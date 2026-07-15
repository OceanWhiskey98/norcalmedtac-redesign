import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./sanity/schemaTypes";
import { studioStructure } from "./sanity/structure";
import {
  requireSanityTarget,
  sanityTargetLabel,
} from "./sanity/environment.mjs";

const { projectId, dataset } = requireSanityTarget();
const apiVersion = "2025-01-01";

export default defineConfig({
  name: "norcalmedtac",
  title: `NorCal MedTac Studio — ${sanityTargetLabel({ projectId, dataset })}`,
  projectId,
  dataset,
  apiVersion,
  basePath: "/studio",
  plugins: [structureTool({ structure: studioStructure })],
  schema: {
    types: schemaTypes,
  },
});
