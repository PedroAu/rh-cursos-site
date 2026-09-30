import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const template = readFileSync(new URL("../template.yaml", import.meta.url), "utf8");

describe("SAM alarm delivery", () => {
  it("keeps the collector schedule disabled by default", () => {
    expect(template).toMatch(/ScheduleState:\n\s+Type: String\n\s+Default: DISABLED/);
  });

  it("routes every alarm and recovery to a deployment-provided SNS topic", () => {
    expect(template).toContain("AlarmActionsEnabled:\n    Type: String\n    Default: 'false'");
    expect(template).toMatch(
      /AlarmNotificationTopicArn:\n\s+Type: String\n\s+AllowedPattern: '\^arn:\(aws\|aws-us-gov\|aws-cn\):sns:/,
    );
    const alarmBlocks = template.match(
      /  (?:CollectorErrors|CollectorThrottles|CollectorDuration|CollectorDlq)Alarm:\n[\s\S]*?(?=\n  [A-Za-z]|\nOutputs:)/g,
    ) ?? [];
    expect(alarmBlocks).toHaveLength(4);
    for (const alarm of alarmBlocks) {
      expect(alarm).toContain("ActionsEnabled: !If [EnableAlarmActions, true, false]");
      expect(alarm).toContain("AlarmActions:\n        - !Ref AlarmNotificationTopicArn");
      expect(alarm).toContain("OKActions:\n        - !Ref AlarmNotificationTopicArn");
    }
    expect(template).not.toContain("AWS::SNS::Subscription");
  });
});
