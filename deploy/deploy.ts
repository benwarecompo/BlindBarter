// deploy/001_deploy_blind_barter.ts
import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async (hre: HardhatRuntimeEnvironment) => {
  const { deployments, getNamedAccounts, network } = hre;
  const { deploy, log, read } = deployments;
  const { deployer } = await getNamedAccounts();

  log("----------------------------------------------------");
  log(`Network: ${network.name}`);
  log(`Deployer: ${deployer}`);

  const contractFQN = "contracts/BlindBarter.sol:BlindBarter";

  const res = await deploy("BlindBarter", {
    from: deployer,
    contract: contractFQN,
    args: [],                 // constructor has no args
    log: true,
    // gasLimit: 5_000_000,   // uncomment if you want to pin a limit
  });

  log(`✅ BlindBarter deployed at: ${res.address}`);

  // sanity checks
  try {
    const version: string = await read("BlindBarter", "version");
    log(`ℹ️ version(): ${version}`);
  } catch (e) {
    log(`(warn) version() read failed: ${(e as Error).message}`);
  }

  log("----------------------------------------------------");
};

export default func;
func.id = "deploy_BlindBarter";
func.tags = ["BlindBarter"];
