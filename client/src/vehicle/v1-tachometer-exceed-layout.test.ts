import assert from "node:assert/strict";
import test from "node:test";
import { exceedPresentation, exceedVisibilityForLayout } from "./v1-tachometer-presentation";

const usable = { active: false, usable: true, displayFull: false, full: false, physicalUsable: true };
const idle = { fullSessionActive: false, active: false, usable: false, mode: 0 };

test("布局有 instAccelGaugeUsable（陆服 v1_exceed / xun）时可见性不变", () => {
  const { visibility } = exceedPresentation("V1GenTacho", idle, usable);
  const names = new Set(["instAccelGauge", "instAccelGaugeUsable", "instAccelGaugeOn", "instAccelBar"]);
  assert.equal(exceedVisibilityForLayout(visibility, names), visibility);
  assert.equal(visibility.instAccelGaugeUsable, true);
  assert.equal(visibility.instAccelGauge, false);
});

test("台服 tw_v1_exceed 没有 instAccelGaugeUsable：可用状态改显示 instAccelGauge，加速条仍有定位面板", () => {
  const { visibility } = exceedPresentation("V1GenTacho", idle, usable);
  const names = new Set(["instAccelGauge", "instAccelGaugeOn", "instAccelBar"]);
  const result = exceedVisibilityForLayout(visibility, names);
  assert.equal(result.instAccelGauge, true);
  assert.equal(result.instAccelGaugeOn, false);
  assert.deepEqual(visibility.instAccelGauge, false, "the input is not mutated");
});

test("只有 instAccelGaugeOn 时退回到 instAccelGaugeOn", () => {
  const { visibility } = exceedPresentation("V1GenTacho", idle, usable);
  const result = exceedVisibilityForLayout(visibility, new Set(["instAccelGaugeOn", "instAccelBar"]));
  assert.equal(result.instAccelGaugeOn, true);
});

test("非可用状态（未充满与启动中）不改动", () => {
  const notUsable = exceedPresentation("V1GenTacho", idle,
    { ...usable, usable: false, physicalUsable: false }).visibility;
  const names = new Set(["instAccelGauge", "instAccelGaugeOn"]);
  assert.equal(exceedVisibilityForLayout(notUsable, names), notUsable);
  const active = exceedPresentation("V1GenTacho", idle, { ...usable, active: true }).visibility;
  assert.equal(exceedVisibilityForLayout(active, names), active);
});
