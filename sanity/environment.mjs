const projectIdVariable = "NEXT_PUBLIC_SANITY_PROJECT_ID";
const datasetVariable = "NEXT_PUBLIC_SANITY_DATASET";

function requiredValue(environment, variableName) {
  const value = environment[variableName]?.trim();

  if (!value) {
    throw new Error(
      `[Sanity configuration] Missing ${variableName}. Studio and CLI startup is blocked until an explicit Sanity target is configured.`,
    );
  }

  return value;
}

export function requireSanityTarget(environment = process.env) {
  return {
    projectId: requiredValue(environment, projectIdVariable),
    dataset: requiredValue(environment, datasetVariable),
  };
}

export function sanityTargetLabel({ projectId, dataset }) {
  return `${projectId}/${dataset}`;
}
