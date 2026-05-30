import { spawn } from 'node:child_process';

export function runWx(args, options = {}) {
  const command = options.command || process.env.WXLA_WX_BIN || 'wx';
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
      reject(new Error(`Failed to run ${command}. Install wx-cli first: npm install -g @jackwener/wx-cli\n${error.message}`));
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
