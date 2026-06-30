import {ssz} from "@lodestar/types";
import {getCachedBeaconState} from "../cache/stateCache.js";
import {CachedBeaconStateGloas, CachedBeaconStateHeze} from "../types.js";

/**
 * Upgrade a state from Gloas to Heze.
 * Heze has the same SSZ shape as Gloas.
 */
export function upgradeStateToHeze(stateGloas: CachedBeaconStateGloas): CachedBeaconStateHeze {
  const {config} = stateGloas;

  const stateGloasNode = ssz.gloas.BeaconState.commitViewDU(stateGloas);
  const stateHezeView = ssz.heze.BeaconState.getViewDU(stateGloasNode);

  const stateHeze = getCachedBeaconState(stateHezeView, stateGloas);

  stateHeze.fork = ssz.phase0.Fork.toViewDU({
    previousVersion: stateGloas.fork.currentVersion,
    currentVersion: config.HEZE_FORK_VERSION,
    epoch: stateGloas.epochCtx.epoch,
  });

  stateHeze.commit();
  // Clear cache to ensure the cache is keyed against the Heze state view.
  // biome-ignore lint/complexity/useLiteralKeys: It is a protected attribute
  stateHeze["clearCache"]();

  return stateHeze;
}
