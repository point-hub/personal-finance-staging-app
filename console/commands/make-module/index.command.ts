import { BaseCommand, Color } from '@point-hub/express-cli';
import { camelCase, kebabCase, pascalCase, snakeCase, titleCase } from '@point-hub/express-utils';
import fs from 'fs';
import path from 'path';
import pluralize from 'pluralize';

export const stubDir = path.resolve(import.meta.dirname, '../../../stubs');

export default class MakeModule extends BaseCommand {
  constructor() {
    super({
      name: 'make:module',
      description: 'Make a new module',
      summary: 'Make a new module',
      arguments: [
        { name: 'name', description: 'Name of module' },
      ],
      options: [
        {
          type: 'string',
          flag: '--group',
          description: 'Group of module (optional)',
        },
      ],
    });
  }

  async handle(): Promise<void> {
    const name: string = this.toSingular(this.args.name); // used for [module_name]
    const names: string = this.toPlural(name); // used for folder names
    const group: string = this.opts['--group']?.toString() ?? '';
    const groupDir = group ? kebabCase(group) : '';
    const moduleDir = path.join(process.cwd(), 'src/pages', groupDir, names);
    const apiDir = path.join(process.cwd(), 'src/api', groupDir, names);

    if (fs.existsSync(apiDir)) {
      console.error(Color.red('Api directory already exists'));
      return;
    }

    if (fs.existsSync(moduleDir)) {
      console.error(Color.red('Module directory already exists'));
      return;
    }

    this.copyStubs(path.join(stubDir, 'api'), apiDir, name, group);
    this.copyStubs(path.join(stubDir, 'module'), moduleDir, name, group);
    this.registerRoute(names, groupDir);
    this.addSidebarMenu(names, groupDir);
    this.addSetting(names, groupDir);
  }

  replacePlaceholders(text: string, name: string, group: string): string {
    // No group: remove its placeholders and the "/", "_" or "-" after them
    if (!group) {
      text = text.replace(/^.*\/\/ \[if_group\].*(\r?\n|$)/gm, '');
      text = text.replace(/\[group_name\]\[[^\]]+\][/_-]?/g, '');
    } else {
      text = text.replace(/[ \t]*\/\/ \[if_group\]/g, '');
      // A module name that follows a group name in camelCase needs a capital
      text = text.replace(/(\[group_names?\]\[c\]\[module_names?\])\[c\]/g, '$1[p]');
    }

    const targets = [
      ['group_name', group],
      ['module_name', name],
      ['module_names', this.toPlural(name)],
    ];

    for (const [target, value] of targets) {
      if (!value) continue;

      const snake = snakeCase(value);
      const kebab = kebabCase(value);
      const words = snake.split('_');

      const formats = {
        'u': words.join('').toUpperCase(), // PURCHASEORDER
        'u_': snake.toUpperCase(), // PURCHASE_ORDER
        'u-': kebab.toUpperCase(), // PURCHASE-ORDER
        'l': words.join('').toLowerCase(), // purchaseorder
        'l_': snake, // purchase_order
        'l-': kebab, // purchase-order
        'c': camelCase(value), // purchaseOrder
        'p': pascalCase(value), // PurchaseOrder
        't': titleCase(words.join(' ')), // Purchase Order
      };

      for (const [format, result] of Object.entries(formats)) {
        text = text.replaceAll(`[${target}][${format}]`, result);
      }
    }

    return text;
  }

  // Pluralize only the last word: purchase-order -> purchase-orders
  toPlural(value: string): string {
    if (!value) return '';

    const words = snakeCase(value).split('_');
    words.push(pluralize(words.pop()!));

    return words.join('-');
  }

  // Singularize only the last word: purchase-orders -> purchase-order
  toSingular(value: string): string {
    if (!value) return '';

    const words = snakeCase(value).split('_');
    words.push(pluralize.singular(words.pop()!));

    return words.join('-');
  }

  copyStubs(sourceDir: string, targetDir: string, name: string, group: string): void {
    fs.mkdirSync(targetDir, { recursive: true });

    for (const entry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
      const sourcePath = path.join(sourceDir, entry.name);
      const targetName = this.replacePlaceholders(entry.name, name, group).replace(/\.stub$/, '');
      const targetPath = path.join(targetDir, targetName);

      if (entry.isDirectory()) {
        this.copyStubs(sourcePath, targetPath, name, group);
      } else {
        const content = fs.readFileSync(sourcePath, 'utf-8');
        fs.writeFileSync(targetPath, this.replacePlaceholders(content, name, group));
        console.info(path.relative(process.cwd(), targetPath), 'has been created');
      }
    }
  }

  registerRoute(names: string, groupDir: string): void {
    const routerPath = path.join(process.cwd(), 'src/router/index.ts');

    // No group: register the module in the main router
    if (!groupDir) {
      this.addRoute(routerPath, `routes${pascalCase(names)}`, `@/pages/${names}/routes`);
      return;
    }

    const groupPath = path.join(process.cwd(), 'src/pages', groupDir);
    const groupRoutesPath = path.join(groupPath, 'routes.ts');
    const groupIndexPath = path.join(groupPath, 'index.vue');

    this.createFromStub('routes.ts.stub', groupRoutesPath, groupDir);
    this.createFromStub('index.vue.stub', groupIndexPath, groupDir);

    // Register the module in the group, then the group in the main router
    const moduleVariable = `${camelCase(this.toSingular(names))}Routes`;
    this.addRoute(groupRoutesPath, moduleVariable, `./${names}/routes`);
    this.addRoute(routerPath, `routes${pascalCase(groupDir)}`, `@/pages/${groupDir}/routes`);
    this.addMenu(groupIndexPath, names, groupDir);
    this.addHomeMenu(names, groupDir);
  }

  createFromStub(stubName: string, targetPath: string, groupDir: string): void {
    // Keep existing files
    if (fs.existsSync(targetPath)) return;

    const content = fs.readFileSync(path.join(stubDir, 'group', stubName), 'utf-8');

    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, this.replacePlaceholders(content, '', groupDir));
    console.info(path.relative(process.cwd(), targetPath), 'has been created');
  }

  addRoute(filePath: string, variable: string, importPath: string): void {
    const file = path.relative(process.cwd(), filePath);
    let content = fs.readFileSync(filePath, 'utf-8');

    // Already registered
    if (content.includes(`from '${importPath}'`)) return;

    if (!content.includes('// make:module imports') || !content.includes('// make:module routes')) {
      console.error(Color.red(`Markers not found in ${file}, add ${variable} manually`));
      return;
    }

    content = content
      .replace('// make:module imports', `import ${variable} from '${importPath}';\n$&`)
      .replace(/^([ \t]*)\/\/ make:module routes/m, `$1${variable},\n$&`);

    fs.writeFileSync(filePath, content);
    console.info(file, 'has been updated');
  }

  // Insert a stub above a marker, keeping the marker's indentation
  insertStub(content: string, marker: string, stubName: string, names: string, groupDir: string, stubFolder: string): string | null {
    const pattern = new RegExp(`^([ \\t]*)${marker}[ \\t]*\\r?$`, 'm');
    if (!pattern.test(content)) return null;

    const stub = fs.readFileSync(path.join(stubDir, stubFolder, stubName), 'utf-8').trimEnd();
    const block = this.replacePlaceholders(stub, this.toSingular(names), groupDir);

    return content.replace(pattern, (line, indent) => {
      const indented = block.split(/\r?\n/).map(row => indent + row).join('\n');
      return `${indented}\n${line}`;
    });
  }

  addMenu(filePath: string, names: string, groupDir: string): void {
    const file = path.relative(process.cwd(), filePath);
    const content = fs.readFileSync(filePath, 'utf-8');

    if (content.includes(`path: '/${groupDir}/${names}'`)) return; // already listed

    const updated = this.insertStub(content, '// make:module menus', 'index-item.ts.stub', names, groupDir, 'menu');

    if (!updated) {
      console.error(Color.red(`Marker not found in ${file}, add the menu manually`));
      return;
    }

    fs.writeFileSync(filePath, updated);
    console.info(file, 'has been updated');
  }

  addSidebarMenu(names: string, groupDir: string): void {
    const layoutPath = path.join(process.cwd(), 'src/layouts/app.vue');
    const file = path.relative(process.cwd(), layoutPath);
    let content = fs.readFileSync(layoutPath, 'utf-8');

    const menuPath = groupDir ? `/${groupDir}/${names}` : `/${names}`;
    if (content.includes(`path: '${menuPath}'`)) return; // already listed

    const mainMarker = '// make:module sidebar';
    let updated: string | null;

    if (!groupDir) {
      updated = this.insertStub(content, mainMarker, 'sidebar-module.ts.stub', names, groupDir, 'menu');
    } else {
      // New group: add the group block first
      if (!content.includes(`const ${camelCase(groupDir)}Menu =`)) {
        content = this.insertStub(content, mainMarker, 'sidebar-group.ts.stub', names, groupDir, 'menu') ?? content;
      }
      updated = this.insertStub(content, `${mainMarker}:${groupDir}`, 'sidebar-item.ts.stub', names, groupDir, 'menu');
    }

    if (!updated) {
      console.error(Color.red(`Marker not found in ${file}, add the menu manually`));
      return;
    }

    fs.writeFileSync(layoutPath, updated);
    console.info(file, 'has been updated');
  }

  addHomeMenu(names: string, groupDir: string): void {
    const homePath = path.join(process.cwd(), 'src/pages/home.vue');
    const file = path.relative(process.cwd(), homePath);
    const content = fs.readFileSync(homePath, 'utf-8');

    if (content.includes(`path: '/${groupDir}'`)) return; // already listed

    const updated = this.insertStub(content, '// make:module home', 'home-item.ts.stub', names, groupDir, 'menu');

    if (!updated) {
      console.error(Color.red(`Marker not found in ${file}, add the menu manually`));
      return;
    }

    fs.writeFileSync(homePath, updated);
    console.info(file, 'has been updated');
  }

  addSetting(names: string, groupDir: string): void {
    // Change this to the real path of your settings type file
    const settingPath = path.join(process.cwd(), 'src/api/settings/types.ts');
    const file = path.relative(process.cwd(), settingPath);
    const content = fs.readFileSync(settingPath, 'utf-8');

    const importPath = path.posix.join('@/pages', groupDir, names, 'constants');
    if (content.includes(`from '${importPath}'`)) return; // already registered

    const withImport = this.insertStub(content, '// make:module imports', 'import.ts.stub', names, groupDir, 'setting');
    const updated = withImport && this.insertStub(withImport, '// make:module settings', 'type.ts.stub', names, groupDir, 'setting');

    if (!updated) {
      console.error(Color.red(`Markers not found in ${file}, add the setting manually`));
      return;
    }

    fs.writeFileSync(settingPath, updated);
    console.info(file, 'has been updated');
  }
}