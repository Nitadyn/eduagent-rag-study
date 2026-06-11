const fs = require('fs');
const path = require('path');
const config = require('./config');

fs.mkdirSync(config.logDir, { recursive: true });
const logFile = path.join(config.logDir, 'eduagent.log');

function write(level, message, meta = {}) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    message,
    ...meta
  };
  const line = JSON.stringify(entry);
  fs.appendFileSync(logFile, line + '\n');
  if (level === 'error') console.error(line);
  else console.log(line);
}

module.exports = {
  info: (message, meta) => write('info', message, meta),
  warn: (message, meta) => write('warn', message, meta),
  error: (message, meta) => write('error', message, meta)
};
