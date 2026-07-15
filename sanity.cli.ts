import { defineCliConfig } from "sanity/cli";
import { requireSanityTarget } from "./sanity/environment.mjs";

const { projectId, dataset } = requireSanityTarget();

export default defineCliConfig({
  api: {
    projectId,
    dataset,
  },
});
