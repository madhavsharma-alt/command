#!/usr/bin/env node
// santa wall [N] | santa factory [N]   play full screen on this computer; N = only that screen.
// santa [story|fun] [number of screens]   serve displays over the network; type "story", "fun" or "restart" + Enter to switch them.
import http from 'node:http';
import { createReadStream, readFileSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { spawn } from 'node:child_process';
import os from 'node:os';

const PORT = Number(process.env.PORT ?? 8050), root = import.meta.dirname, boot = Date.now();
const { scenes } = JSON.parse(readFileSync(`${root}/scenes.json`));
const command = process.argv[2] ?? 'story', count = Number(process.argv[3] ?? (command === 'story' || command === 'fun' ? scenes.length : 0));
const play = { wall: scenes.length, factory: 4 }[command]; // how many screens a full-screen command has
if (!(play || ['story', 'fun'].includes(command)) || !Number.isInteger(count) || count < (play ? 0 : 1) || count > (play ?? 99)) { console.error('usage: santa wall [1-6] | santa factory [1-4] | santa story|fun [number of screens]'); process.exit(1); }
let mode = command === 'fun' ? 'fun' : 'story';
const screens = play ? scenes.length : count;
const soon = () => Date.now() + 4000; // screens poll every 2s, so all of them know before it starts
let epoch = play && count ? 0 : soon(); // single screens follow the time of day, so separate computers agree without a network
const files = { '/wall': ['public/wall.html', 'text/html'], '/factory': ['public/wall.html', 'text/html'], '/': ['public/index.html', 'text/html'], '/fun.js': ['public/fun.js', 'text/javascript'], '/timeline.js': ['public/timeline.js', 'text/javascript'] };

http.createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  if (path === '/state') return res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify({ boot, now: Date.now(), epoch, mode, screens, scenes }));
  if (path === '/screen.sh' || path === '/screen.ps1') { // launchers, already pointing at the address they were fetched from
    const host = /^[\w.\-:\[\]]+$/.test(req.headers.host ?? '') ? req.headers.host : `localhost:${PORT}`;
    return res.writeHead(200, { 'content-type': 'text/plain' }).end(readFileSync(root + path, 'utf8').replace('http://localhost:8050', `http://${host}`));
  }
  const [file, type] = files[path] ?? (/^\/clips\/(\d+|launch|factory-[1-4])\.mp4$/.test(path) ? [path.slice(1), 'video/mp4'] : []);
  const info = file && await stat(`${root}/${file}`).catch(() => null);
  if (!info) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': type, 'content-length': info.size, 'cache-control': 'no-cache' });
  createReadStream(`${root}/${file}`).on('error', () => res.destroy()).pipe(res);
}).listen(play ? 0 : PORT, play ? '127.0.0.1' : undefined, function () {
  if (play) {
    const args = [String(count), `http://127.0.0.1:${this.address().port}`], env = { ...process.env, MODE: command === 'factory' ? 'factory' : '' }, win = process.platform === 'win32';
    console.log(`Playing ${command}${count ? ` screen ${count}` : ''}. To stop: ${win ? 'Alt+F4, then Ctrl+C here' : 'quit the browser (Mac: Cmd+Q) or press Ctrl+C here'}.`);
    const browser = win ? spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', `${root}/screen.ps1`, ...args], { env, stdio: ['ignore', 'inherit', 'inherit'] }) : spawn('sh', [`${root}/screen.sh`, ...args], { env, stdio: ['ignore', 'inherit', 'ignore'] });
    return browser.on('exit', code => { if (code || !win) process.exit(code ?? 0); }); // on Windows the launcher returns at once and the server must stay
  }
  const ips = Object.values(os.networkInterfaces()).flat().filter(i => i.family === 'IPv4' && !i.internal).map(i => i.address);
  console.log(`${mode}, ${screens} screens. Preview all: http://localhost:${PORT}/wall\nFactory line on 4 more displays, preview: http://localhost:${PORT}/factory\nRun on each display (N = screen number, 1 = leftmost):`);
  for (const ip of ips.length ? ips : ['localhost']) console.log(`  Mac/Linux:  curl -s http://${ip}:${PORT}/screen.sh | sh -s N\n  Windows:    & ([scriptblock]::Create((irm http://${ip}:${PORT}/screen.ps1))) N`);
  console.log('For a factory display use  MODE=factory sh -s N  (Windows: first run $env:MODE = "factory"), N = 1 to 4, and 1 is the rightmost.');
  console.log('Type story, fun or restart + Enter.');
});

if (!play) createInterface({ input: process.stdin }).on('line', l => {
  l = l.trim();
  if (!['story', 'fun', 'restart'].includes(l)) return console.log('Type story, fun or restart');
  if (l !== 'restart') mode = l;
  epoch = soon(); console.log(`${mode} starts in 4s`);
});
