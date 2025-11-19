const os = require("os");
const fs = require("fs");
const path = require("path");

function getPreferredLocalIp() {
  const nets = os.networkInterfaces();
  const candidates = [];

  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === "IPv4" && !net.internal) {
        candidates.push(net.address);
      }
    }
  }

  const prefer = candidates.find(
    (ip) =>
      /^10\./.test(ip) ||
      /^192\.168\./.test(ip) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)
  );
  return prefer || candidates[0] || null;
}

function updateEnvFile(envPath, ip) {
  let content = "";
  if (fs.existsSync(envPath)) {
    content = fs.readFileSync(envPath, "utf8");
    if (new RegExp("^IP=", "m").test(content)) {
      content = content.replace(/^IP=.*$/m, `IP=${ip}`);
    } else {
      if (!content.endsWith("\n")) content += "\n";
      content += `IP=${ip}\n`;
    }
  } else {
    content = `IP=${ip}\n`;
  }
  fs.writeFileSync(envPath, content, "utf8");
}

async function main() {
  const args = process.argv.slice(2);

  // Flags:
  // --ip=1.2.3.4        -> force IP
  // --android           -> use 10.0.2.2
  // --genymotion        -> use 10.0.3.2
  // --env-file=name     -> filename to write (default: .env.local)
  // --env-path=fullpath -> full path to file (overrides env-file and default)
  const envFileArg = args.find((a) => a.startsWith("--env-file="));
  const envPathArg = args.find((a) => a.startsWith("--env-path="));

  // default filename at parent project root
  const envFileName = envFileArg ? envFileArg.split("=")[1] : ".env.local";
  const forcedIpArg = args.find((a) => a.startsWith("--ip="));
  const forcedIp = forcedIpArg ? forcedIpArg.split("=")[1] : null;

  // default target: two levels up from scripts (pacotedeviagens/.env.local)
  let envPath;
  if (envPathArg) {
    envPath = path.resolve(envPathArg.split("=")[1]);
  } else {
    const projectRoot = path.resolve(__dirname, "..", "..");
    envPath = path.resolve(projectRoot, envFileName);
  }

  let ip = forcedIp;
  if (!ip) {
    if (args.includes("--android")) ip = "10.0.2.2";
    else if (args.includes("--genymotion")) ip = "10.0.3.2";
    else ip = getPreferredLocalIp();
  }

  if (!ip) {
    console.error(
      "Não foi possível detectar um IP válido. Execute com --ip=IP ou verifique suas interfaces de rede."
    );
    process.exit(1);
  }

  try {
    updateEnvFile(envPath, ip);
    console.log(`Arquivo atualizado: ${envPath}`);
    console.log(`IP=${ip}`);
  } catch (err) {
    console.error("Erro ao atualizar o arquivo:", err.message || err);
    process.exit(1);
  }
}

main();
