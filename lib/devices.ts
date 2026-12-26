export type Os = 'android' | 'ios' | 'ipados' | 'feature';

export type Device = {
  id: string;
  brand: string;
  name: string;
  model: string;
  os: Os;
  version: string;
};

export type Identity = 'uc' | 'chrome' | 'reduced' | 'safari';

export const IDENTITIES: { id: Identity; label: string }[] = [
  { id: 'uc', label: 'UC Browser' },
  { id: 'chrome', label: 'Chrome' },
  { id: 'reduced', label: 'Chrome المختصر' },
  { id: 'safari', label: 'Safari' },
];

const CHROME = '159.0.8154.112';
const UC = '15.4.2.1418';
const UC_ENGINE = '100.0.4896.58';
const SAFARI = '27.3';

const list = (brand: string, rows: [string, string, string, Os?][]): Device[] =>
  rows.map(([name, model, version, os]) => ({
    id: `${brand}-${name}`,
    brand,
    name,
    model,
    version,
    os: os ?? 'android',
  }));

export const DEVICES: Device[] = [
  ...list('Samsung', [
    ['Galaxy S26 Ultra', 'SM-S948B', '16'],
    ['Galaxy S25 Ultra', 'SM-S938B', '16'],
    ['Galaxy S24 Ultra', 'SM-S928B', '16'],
    ['Galaxy Z Fold6', 'SM-F956B', '16'],
    ['Galaxy A55 5G', 'SM-A556B', '15'],
    ['Galaxy A16', 'SM-A165F', '15'],
  ]),
  ...list('Apple', [
    ['iPhone (iOS 27)', 'iPhone', '27', 'ios'],
    ['iPhone (iOS 18)', 'iPhone', '18', 'ios'],
    ['iPad (iPadOS 27)', 'iPad', '27', 'ipados'],
  ]),
  ...list('Xiaomi', [
    ['Xiaomi 15 Ultra', '25010PN30G', '15'],
    ['Xiaomi 14', '23127PN0CG', '15'],
    ['Redmi Note 13 Pro 5G', '2312DRA50G', '14'],
    ['POCO F6', '24069PC21G', '15'],
  ]),
  ...list('Huawei', [
    ['Pura 70 Pro', 'HBN-LX9', '12'],
    ['Mate 60 Pro', 'ALN-AL00', '12'],
    ['P30 Pro', 'VOG-L29', '10'],
    ['nova 11', 'FOA-LX9', '12'],
  ]),
  ...list('Honor', [
    ['Magic6 Pro', 'BVL-N49', '15'],
    ['Honor 200', 'ELI-NX9', '15'],
    ['Honor X9b', 'ALI-NX1', '14'],
  ]),
  ...list('OPPO', [
    ['Find X8 Pro', 'CPH2659', '15'],
    ['Reno12 5G', 'CPH2625', '15'],
    ['OPPO A78', 'CPH2565', '14'],
  ]),
  ...list('vivo', [
    ['X200 Pro', 'V2413', '15'],
    ['V30', 'V2318', '14'],
    ['Y36', 'V2247', '14'],
  ]),
  ...list('OnePlus', [
    ['OnePlus 13', 'CPH2653', '16'],
    ['OnePlus 12', 'CPH2581', '15'],
    ['Nord 4', 'CPH2661', '15'],
  ]),
  ...list('realme', [
    ['GT 6', 'RMX3851', '15'],
    ['12 Pro+ 5G', 'RMX3840', '15'],
    ['C67', 'RMX3890', '14'],
  ]),
  ...list('Google', [
    ['Pixel 10 Pro', 'Pixel 10 Pro', '16'],
    ['Pixel 9', 'Pixel 9', '16'],
    ['Pixel 8a', 'Pixel 8a', '16'],
  ]),
  ...list('Motorola', [
    ['Edge 50 Pro', 'motorola edge 50 pro', '15'],
    ['Moto G84 5G', 'moto g84 5G', '14'],
  ]),
  ...list('Sony', [
    ['Xperia 1 VI', 'XQ-EC54', '15'],
    ['Xperia 1 V', 'XQ-DQ54', '14'],
  ]),
  ...list('Nokia', [
    ['Nokia G42 5G', 'Nokia G42 5G', '14'],
    ['Nokia X30 5G', 'Nokia X30 5G', '14'],
    ['Nokia 3110c (هاتف قديم)', 'Nokia3110c', 'S40', 'feature'],
  ]),
  ...list('Tecno', [['Camon 20 Pro 5G', 'TECNO CK8n', '13']]),
  ...list('Infinix', [['Note 40 Pro', 'Infinix X6850', '14']]),
  ...list('Nothing', [['Phone (2)', 'A065', '15']]),
  ...list('ASUS', [['ROG Phone 8', 'ASUS_AI2401', '14']]),
];

export const BRANDS = Array.from(new Set(DEVICES.map((d) => d.brand)));

/** The identity actually used: not every browser exists on every platform. */
export function effectiveIdentity(d: Device, identity: Identity): Identity {
  if (d.os === 'feature') return 'uc';
  if (d.os === 'ios' || d.os === 'ipados') return identity === 'chrome' || identity === 'reduced' ? 'chrome' : 'safari';
  return identity === 'safari' ? 'chrome' : identity;
}

export function identityLabel(d: Device, identity: Identity): string {
  const e = effectiveIdentity(d, identity);
  return IDENTITIES.find((i) => i.id === e)!.label;
}

export function buildUA(d: Device, identity: Identity): string {
  const e = effectiveIdentity(d, identity);
  if (d.os === 'feature') {
    return `${d.model}/2.0 (07.21) Profile/MIDP-2.0 Configuration/CLDC-1.1 UCWEB/2.0 (Java; U; MIDP-2.0; en-US; ${d.model}) U2/1.0.0 UCBrowser/9.5.0.449 U2/1.0.0 Mobile`;
  }
  if (d.os === 'ios' || d.os === 'ipados') {
    const pad = d.os === 'ipados';
    // Safari on iOS 26+ reports a frozen OS version
    const osv = d.version === '18' ? '18_5' : '18_7';
    const cpu = pad ? `iPad; CPU OS ${osv} like Mac OS X` : `iPhone; CPU iPhone OS ${osv} like Mac OS X`;
    const base = `Mozilla/5.0 (${cpu}) AppleWebKit/605.1.15 (KHTML, like Gecko)`;
    if (e === 'chrome') return `${base} CriOS/${CHROME} Mobile/15E148 Safari/604.1`;
    return `${base} Version/${d.version === '18' ? '18.5' : SAFARI} Mobile/15E148 Safari/604.1`;
  }
  if (e === 'reduced') {
    return 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36';
  }
  if (e === 'uc') {
    return `Mozilla/5.0 (Linux; U; Android ${d.version}; en-US; ${d.model}) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/${UC_ENGINE} UCBrowser/${UC} Mobile Safari/537.36`;
  }
  return `Mozilla/5.0 (Linux; Android ${d.version}; ${d.model}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROME} Mobile Safari/537.36`;
}

export const DESKTOP_UA = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36`;
