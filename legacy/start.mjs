import { cpSync, mkdirSync, readdirSync, existsSync, copyFileSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const mysql = process.env.FMCU_DB_HOST;
const root = resolve('.runtime', mysql ? 'wordpress-maria' : 'wordpress');
const source = resolve(process.env.WP_CORE_DIR || '../../foldform/.runtime/wordpress');
const content = root + '/wp-content';
const php = process.env.PHP_BINARY || 'php';
const flags = ['-d','display_errors=0','-d','log_errors=1','-d','upload_max_filesize=0','-d','file_uploads=0','-d','post_max_size=24K',
  ...(mysql ? ['-d','extension=mysqli'] : ['-d','extension=pdo_sqlite','-d','extension=sqlite3'])];
const options = {stdio:'inherit',env:{...process.env,FMCU_WP:root}};
const action = process.argv[2] || 'start';
const run = name => {
  const result = spawnSync(php,[...flags, name + '.php'],options);
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error('WordPress '+name+' failed');
};
if (action !== 'export') {
  mkdirSync(content + '/mu-plugins',{recursive:true});
  if (!existsSync(root + '/wp-includes/version.php')) {
    if (!existsSync(source+'/wp-includes/version.php')) throw Error('Set WP_CORE_DIR to a clean extracted copy of WordPress 7.2.');
    for (const file of readdirSync(source)) {
      if (/^(?:index|wp-[a-z-]+)\.php$/.test(file) && !file.startsWith('wp-config')) copyFileSync(source+'/'+file,root+'/'+file);
    }
    for (const dir of ['wp-admin','wp-includes']) cpSync(source+'/'+dir,root+'/'+dir,{recursive:true});
  }
  if (!mysql && !existsSync(content+'/db.php')) {
    const integration=process.env.WP_SQLITE_DIR || source+'/wp-content/plugins/sqlite-database-integration';
    cpSync(integration,content+'/plugins/sqlite-database-integration',{recursive:true});
    copyFileSync(integration+'/db.copy',content+'/db.php');
  }
  if (!existsSync('.runtime/salt')) writeFileSync('.runtime/salt',randomBytes(64).toString('hex'),{mode:0o600});
  copyFileSync('wp-config.php',root+'/wp-config.php');
  copyFileSync('admissions.php',content+'/mu-plugins/fmcu-admissions.php');
  cpSync('theme',content+'/themes/fmcu',{recursive:true});
  if (action!=='serve') run('seed');
}
if (action!=='serve' && (existsSync('../shared/content.json') || action==='export')) run('export');
if (action==='start' || action==='serve') {
  const server = spawn(php,[...flags,'-d','zend_extension=opcache','-d','opcache.enable_cli=1','-d','opcache.revalidate_freq=0','-S','127.0.0.1:4631','-t',root,resolve('router.php')],options);
  process.on('SIGINT',()=>server.kill());
  process.on('SIGTERM',()=>server.kill());
  server.on('exit',code=>process.exit(code ?? 0));
}

