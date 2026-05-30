import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packageRoot = path.resolve(__dirname, '..');

export function runWx(args, options = {}) {
  const command = resolveWxCommand(options);
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd || process.cwd(),
      env: { ...process.env, ...options.env },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', (error) => {
      reject(new Error(`Failed to run wx-cli through ${command}. Try reinstalling: npm install -g wechat-local-agent\n${error.message}`));
    });
    child.on('close', (code) => {
      if (code === 0) {
        resolve({ code, stdout, stderr });
      } else {
        reject(new Error(`wx ${args.join(' ')} failed with code ${code}\n${stderr || stdout}`));
      }
    });
  });
}

export async function runWxJson(args, options = {}) {
  const withJson = args.includes('--json') ? args : [...args, '--json'];
  const result = await runWx(withJson, options);
  try {
    return JSON.parse(result.stdout);
  } catch (error) {
    throw new Error(`wx ${withJson.join(' ')} did not return JSON\n${error.message}\n${result.stdout.slice(0, 500)}`);
  }
}

export function runWxInteractive(args, options = {}) {
  const command = resolveWxCommand(options);
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd || process.cwd(),
      env: { ...process.env, ...options.env },
      stdio: 'inherit',
    });
    child.on('error', (error) => {
      reject(new Error(`Failed to run wx-cli through ${command}. Try reinstalling: npm install -g wechat-local-agent\n${error.message}`));
    });
    child.on('close', (code) => {
      if (code === 0) resolve({ code });
      else reject(new Error(`wx ${args.join(' ')} failed with code ${code}`));
    });
  });
}

export function resolveWxCommand(options = {}) {
  if (options.command) return options.command;
  if (process.env.WXLA_WX_BIN) return process.env.WXLA_WX_BIN;

  const localCommand = path.join(
    options.packageRoot || packageRoot,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'wx.cmd' : 'wx',
  );
  if (fs.existsSync(localCommand)) return localCommand;

  return 'wx';
}
