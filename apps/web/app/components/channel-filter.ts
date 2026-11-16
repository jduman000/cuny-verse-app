export type Channel = {
  collegeId: string;
  code: string;
  name: string;
};

// Pure function: returns matching channels without changing its inputs.
export function filterChannels(
  channels: readonly Channel[],
  collegeId: string,
  searchText: string,
): Channel[] {
  const query = searchText.trim().toLowerCase();

  return channels.filter(
    (channel) =>
      channel.collegeId === collegeId &&
      (channel.code.toLowerCase().includes(query) ||
        channel.name.toLowerCase().includes(query)),
  );
}
