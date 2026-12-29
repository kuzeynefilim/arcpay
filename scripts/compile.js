const fs = require("fs");
const solc = require("solc");

function compile(files) {
  const sources = Object.fromEntries(files.map(f => [f, { content: fs.readFileSync(f, "utf8") }]));
  const input = { language: "Solidity", sources, settings: { evmVersion: "paris", optimizer: { enabled: true, runs: 200 }, outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } } } };
  const out = JSON.parse(solc.compile(JSON.stringify(input)));
  const errors = (out.errors || []).filter(e => e.severity === "error");
  if (errors.length) throw new Error(errors.map(e => e.formattedMessage).join("\n"));
  const result = {};
  for (const file of Object.values(out.contracts))
    for (const [name, c] of Object.entries(file)) result[name] = { abi: c.abi, bytecode: "0x" + c.evm.bytecode.object };
  return result;
}
module.exports = compile;
if (require.main === module)
{
  fs.mkdirSync("build", { recursive: true });
  const all = compile(["contracts/ArcPayInvoices.sol", "test/MockUSDC.sol"]);
  fs.writeFileSync("build/all.json", JSON.stringify(all));
  fs.writeFileSync("contracts/ArcPayInvoices.json", JSON.stringify(all.ArcPayInvoices));
}
