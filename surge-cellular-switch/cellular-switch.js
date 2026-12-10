// Surge event script: switch outbound mode by cellular egress country.
// Wi-Fi or mainland China egress -> rule mode; other egress -> direct mode.
const KEY = 'cellular_switch_mode';

function setMode(mode, reason) {
  const last = $persistentStore.read(KEY);
  $surge.setOutboundMode(mode);
  if (last !== mode) {
    $persistentStore.write(mode, KEY);
    $notification.post('Surge 出站模式',
      mode === 'direct' ? '已切换为直连（三地卡）' : '已恢复规则模式',
      reason);
  }
  $done();
}

setTimeout(() => {
  const ssid = $network.wifi && $network.wifi.ssid;
  if (ssid) {
    setMode('rule', 'Wi-Fi：' + ssid);
    return;
  }
  $httpClient.get({
    url: 'http://ip-api.com/json/?fields=status,countryCode',
    policy: 'DIRECT',
    timeout: 8
  }, (err, resp, data) => {
    if (err || !data) {
      console.log('查询出口 IP 失败：' + err);
      $done();
      return;
    }
    let info;
    try { info = JSON.parse(data); } catch (e) { $done(); return; }
    if (info.status !== 'success') { $done(); return; }
    if (info.countryCode === 'CN') {
      setMode('rule', '蜂窝出口：' + info.countryCode);
    } else {
      setMode('direct', '蜂窝出口：' + info.countryCode);
    }
  });
}, 4000);
