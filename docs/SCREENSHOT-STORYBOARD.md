# dsh-cal 截图分镜与采集计划（Screenshot Storyboard）

> 状态：待真实采集（未生成 1440×900 实拍图前，严禁在 11 语 README 中嵌入占位 `<img>`）。
> 采集落盘目录：`C:\dshcap\dsh-cal\`（脱敏复核后再拷贝至 `docs/assets/` 并统一回填 11 语 README）。

## 统一视觉规范

- 画布尺寸：`1440×900` PNG，与 DSH 0.4.x 官方控制台主题一致。
- 脱敏要求：严禁出现真实参会人邮箱、私人日程或会议密码；统一使用合成会议标题与 `alice@example.com` 示例地址。

## 分镜清单

| 编号 | 目标文件名 | 场景与画面焦点 | 预期传达卖点 |
| --- | --- | --- | --- |
| Shot 1 | `cal-free-busy-timezone.png` | `cal_free_busy` + `cal_query_events` 输出卡片，展示 Windows 时区自动归一化为 `Asia/Shanghai` 后的空闲时段 | 展示跨时区精确映射与忙闲查询 |
| Shot 2 | `cal-delete-4gate.png` | `cal_delete_event` 触发的四闸审批确认卡（唯一 UID、摘要、外部参会人取消通知提示、Fail-Closed 确认） | 展示外部参会人防误删四道闸门 |
