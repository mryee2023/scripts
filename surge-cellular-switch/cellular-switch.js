// Surge script: switch outbound mode by network.
//   Wi-Fi                        -> rule mode
//   cellular, egress in CN       -> rule mode
//   cellular, egress outside CN  -> direct mode
// The same script serves the event triggers and the panel.
const KEY = 'cellular_switch_mode';
const isEvent = typeof $event !== 'undefined' && !!$event.name;

function flag(cc) {
  if (!cc || cc.length !== 2) return '🏳️';
  return String.fromCodePoint(...cc.toUpperCase().split('').map(c => 0x1F1E6 + c.charCodeAt(0) - 65));
}

function isCellular() {
  try {
    const iface = ($network.v4 && $network.v4.primaryInterface) ||
                  ($network.v6 && $network.v6.primaryInterface) || '';
    return iface.indexOf('pdp_ip') === 0;
  } catch (e) {
    return false;
  }
}

function finish(mode, title, content) {
  if (mode) {
    const last = $persistentStore.read(KEY);
    $surge.setOutboundMode(mode);
    if (last !== mode) {
      $persistentStore.write(mode, KEY);
      if (isEvent) {
        $notification.post('Surge 出站模式',
          mode === 'direct' ? '已切换为直连（三地卡）' : '已恢复规则模式',
          title);
      }
    }
  }
  const direct = mode === 'direct';
  $done({
    title: title,
    content: content + (mode ? '\n出站模式：' + (direct ? '直连' : '规则') : ''),
    icon: direct ? 'antenna.radiowaves.left.and.right' : (mode ? 'checkmark.shield' : 'exclamationmark.triangle'),
    'icon-color': direct ? '#FF9500' : (mode ? '#34C759' : '#FF3B30')
  });
}

function run() {
  const ssid = $network.wifi && $network.wifi.ssid;
  if (ssid) {
    finish('rule', '📶 ' + ssid, 'Wi-Fi');
    return;
  }
  $httpClient.get({
    url: 'http://ip-api.com/json/?fields=status,countryCode,country',
    policy: 'DIRECT',
    timeout: 8
  }, (err, resp, data) => {
    if (err || !data) {
      console.log('查询出口 IP 失败：' + err);
      finish(null, '⚠️ 查询失败', String(err || '无返回数据'));
      return;
    }
    let info;
    try { info = JSON.parse(data); } catch (e) { info = null; }
    if (!info || info.status !== 'success') {
      finish(null, '⚠️ 查询失败', '接口返回异常');
      return;
    }
    const cc = info.countryCode;
    const label = (isCellular() ? '蜂窝' : '网络') + ' · ' + (info.country || cc);
    finish(cc === 'CN' ? 'rule' : 'direct', flag(cc) + ' ' + cc, label);
  });
}

// Event triggers wait for the network to settle; the panel runs right away.
if (isEvent) setTimeout(run, 4000); else run();
