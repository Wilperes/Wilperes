import { Config } from "@remotion/cli/config";
import { existsSync } from "fs";

// Saída padrão do motor: PNG sem perdas por quadro, H.264 alta qualidade.
Config.setVideoImageFormat("png");
Config.setCodec("h264");
Config.setCrf(16);
Config.setOverwriteOutput(true);

// No ambiente em nuvem já existe um Chromium instalado.
const LOCAL_CHROMIUM = "/opt/pw-browsers/chromium_headless_shell";
if (existsSync(LOCAL_CHROMIUM)) {
  Config.setBrowserExecutable(LOCAL_CHROMIUM);
}
