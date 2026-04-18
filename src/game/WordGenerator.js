export const COMMON_WORDS = `the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us`.split(' ')

export const ADVANCED_WORDS = `algorithm function variable parameter callback interface generate dynamic recursive asynchronous protocol implement construct architecture framework deployment optimize performance render module export import declare abstract instance inherit override polymorphism component state lifecycle handler middleware endpoint security authenticate authorize validation schema mutation query subscription database transaction cascade aggregate distinct constraint foreign primary unique index replica iterator generator decorator observable promise resolve reject async await closure prototype delegation encapsulation`.split(' ')

export const ZEN_WORDS = `ephemeral luminous cascade solitude whisper horizon fragment cascade silence radiant tranquil distant ember velvet cascade solace murmur pristine elusive wandering ancient cascade verdant twilight serene gossamer cascade fleeting infinite resonant cascade subtle cascade profound`.split(' ')

export function getWords(n, bank = COMMON_WORDS) {
  const out = []
  for (let i = 0; i < n; i++) {
    out.push(bank[Math.floor(Math.random() * bank.length)])
  }
  return out
}

export function getBankForMode(mode) {
  if (mode === 'zen') return ZEN_WORDS
  if (mode === 'advanced') return ADVANCED_WORDS
  return COMMON_WORDS
}
