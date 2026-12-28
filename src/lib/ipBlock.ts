/** What limits and hashes treat as one visitor: an IPv4 address, or an IPv6 /64,
 *  since one device changes the rest at will. Shared by the Workers. */
export function voterAddress(ip: string): string {
  if (!ip.includes(':')) return ip;
  // Expand "::" before taking the first four groups.
  const [head, tail] = ip.split('::');
  const groups = head ? head.split(':') : [];
  if (tail !== undefined) {
    const rest = tail ? tail.split(':') : [];
    while (groups.length + rest.length < 8) groups.push('0');
    groups.push(...rest);
  }
  return groups.slice(0, 4).join(':').toLowerCase();
}
