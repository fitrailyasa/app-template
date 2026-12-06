const fs = require("fs");
const path = require("path");
const { loadProjectEnv } = require("./env");

const root = path.join(__dirname, "..");
const env = loadProjectEnv(root);
const template = fs.readFileSync(path.join(root, "deploy", "site.conf.template"), "utf8");
const conf = template.replaceAll("{{DOMAIN}}", env.DOMAIN).replaceAll("{{WEB_ROOT}}", env.WEB_ROOT);
const out = path.join(root, "deploy", `${env.DOMAIN}.conf`);
fs.writeFileSync(out, conf);
console.log(out);
