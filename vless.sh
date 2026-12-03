#!/bin/bash
set -e
PORT=443
SNI=www.microsoft.com
UUID=$(sing-box generate uuid)
KEYS=$(sing-box generate reality-keypair)
PRIV=$(echo "$KEYS" | awk '/PrivateKey/{print $2}')
PUB=$(echo "$KEYS" | awk '/PublicKey/{print $2}')
SID=$(sing-box generate rand 8 --hex)
cat > /etc/sing-box/config.json <<EOF
{
  "log": {"level": "warn"},
  "inbounds": [{
    "type": "vless",
    "listen": "::",
    "listen_port": $PORT,
    "users": [{"uuid": "$UUID", "flow": "xtls-rprx-vision"}],
    "tls": {
      "enabled": true,
      "server_name": "$SNI",
      "reality": {
        "enabled": true,
        "handshake": {"server": "$SNI", "server_port": 443},
        "private_key": "$PRIV",
        "short_id": ["$SID"]
      }
    }
  }],
  "outbounds": [{"type": "direct"}]
}
EOF
sing-box check -c /etc/sing-box/config.json
systemctl enable sing-box
systemctl restart sing-box
IP=$(curl -s4 ifconfig.me)
echo "vless://$UUID@$IP:$PORT?encryption=none&flow=xtls-rprx-vision&security=reality&sni=$SNI&fp=chrome&pbk=$PUB&sid=$SID&type=tcp#GCP-Tokyo" > /root/vless.txt
echo "完成，节点链接："
cat /root/vless.txt