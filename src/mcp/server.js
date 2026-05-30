import { callTool, tools } from './tools.js';

export async function runMcpServer({ input = process.stdin, output = process.stdout } = {}) {
  input.setEncoding('utf8');
  let buffer = '';
  for await (const chunk of input) {
    buffer += chunk;
    let message;
    while ((message = takeMessage(buffer))) {
      buffer = message.rest;
      const response = await handleRequest(message.body);
      if (response) output.write(frame(response));
    }
  }
}

export async function handleRequest(request) {
  if (!request || !request.id) return null;
  try {
    if (request.method === 'initialize') {
      return result(request.id, {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'wechat-local-agent', version: '0.1.0' },
      });
    }
    if (request.method === 'tools/list') {
      return result(request.id, { tools });
    }
    if (request.method === 'tools/call') {
      const name = request.params?.name;
      const args = request.params?.arguments || {};
      const data = await callTool(name, args);
      return result(request.id, {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
      });
    }
    return error(request.id, -32601, `Method not found: ${request.method}`);
  } catch (caught) {
    return error(request.id, -32000, caught.message || String(caught));
  }
}

export function frame(message) {
  const body = JSON.stringify(message);
  return `Content-Length: ${Buffer.byteLength(body, 'utf8')}\r\n\r\n${body}`;
}

function takeMessage(buffer) {
  const headerEnd = buffer.indexOf('\r\n\r\n');
  if (headerEnd === -1) return null;
  const header = buffer.slice(0, headerEnd);
  const match = header.match(/Content-Length:\s*(\d+)/i);
  if (!match) throw new Error('Invalid MCP frame: missing Content-Length');
  const length = Number(match[1]);
  const bodyStart = headerEnd + 4;
  const bodyEnd = bodyStart + length;
  if (buffer.length < bodyEnd) return null;
  return {
    body: JSON.parse(buffer.slice(bodyStart, bodyEnd)),
    rest: buffer.slice(bodyEnd),
  };
}

function result(id, value) {
  return { jsonrpc: '2.0', id, result: value };
}

function error(id, code, message) {
  return { jsonrpc: '2.0', id, error: { code, message } };
}
