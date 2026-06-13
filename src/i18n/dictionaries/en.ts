import type { Dictionary } from './ar';

/**
 * English dictionary. Typed against the Arabic source of truth — a missing
 * or extra key fails the build.
 */
const dictionary: Dictionary = {
  meta: {
    title: 'The Hidden Lion | الأسد الخفي',
    description: 'A strategic political card game — play online or locally with your friends',
    ogAlt: 'The Hidden Lion — a strategic political card game',
    pages: {
      local: { title: 'Local Game Setup', description: 'Set up a local game: 5 to 10 players on one device, with bots filling empty seats.' },
      lobby: { title: 'Play Online', description: 'Create a room or join your friends for live play over the internet.' },
      rules: { title: 'How to Play', description: 'The complete rules of The Hidden Lion: teams, rounds, powers, chaos, and the veto.' },
      glossary: { title: 'Lexicon of Power', description: 'A guide to the political terms and concepts used in the game.' },
      contact: { title: 'Contact Us', description: 'Send your feedback, suggestions, or questions about the game.' },
      privacy: { title: 'Privacy', description: 'We collect no data — read our privacy promises.' },
      terms: { title: 'Terms of Use', description: 'Creative Commons CC BY-NC-SA 4.0 license and fair-play etiquette.' },
    },
  },

  common: {
    back: '← Back',
    home: 'Home',
  },

  landing: {
    tagline: 'Syria at a crossroads · Damascus 2024',
    heroAlt: 'The Hidden Lion',
    titlePt1: 'The Hidden',
    titlePt2: 'Lion',
    subtitle: 'A strategic political card game',
    question1: 'Will the revolution triumph and build the state?',
    question2: 'Or will dictatorship return wearing a new face?',
    btnLocal: 'Start a local game',
    btnLocalHint: 'Pass the device between players',
    btnOnline: 'Play online',
    btnOnlineHint: 'With your friends over the internet',
    btnRules: 'How to play',
    btnGlossary: 'Lexicon of power',
    chipPlayers: '5 — 10 players',
  },

  footer: {
    navAria: 'Page links',
    privacy: 'Privacy',
    terms: 'Terms of Use',
    contact: 'Contact Us',
    devBy: 'Developed by',
    creditSeparator: 'and',
    developerName: 'Mohamed Hadri',
    organizationName: 'Syrian Youth Assembly',
    basedOn: 'Based on Secret Hitler · CC BY-NC-SA 4.0',
  },

  game: {
    roles: {
      opposition: 'Opposition',
      loyalist: 'Regime Loyalist',
      hidden_lion: 'The Hidden Lion',
    },
    parties: {
      revolution: 'Revolution',
      regime: 'Regime',
    },
    phases: {
      lobby: 'Lobby',
      night: 'Night Phase',
      election_nomination: 'Nomination',
      election_voting: 'Election Vote',
      legislative_president: 'Legislative Session — President',
      legislative_council: 'Legislative Session — Council',
      executive_action: 'Executive Action',
      veto: 'Veto',
      game_over: 'Game Over',
    },
    powers: {
      none: '',
      investigate: 'Loyalty Investigation',
      special_election: 'Special Election',
      policy_peek: 'Agenda Peek',
      execution: 'Arrest',
    },
    winReasons: {
      five_green: "5 People's Demands enacted — the Revolution wins!",
      six_red: '6 Oppressive Measures imposed — the Regime wins!',
      lion_arrested: 'The Hidden Lion was arrested — the Revolution wins!',
      lion_elected: 'The Hidden Lion became Council President — the Regime wins!',
    },
  },

  setup: {
    stage: 'Stage One',
    heading: 'Assemble the Council',
    description: 'Pick the number of seats and enter player names — empty seats are filled by bots 🤖',
    seatCount: 'Number of seats',
    distribution: 'Distribution',
    playerCount: '{count} players',
    playerBreakdown: '({humans} humans + {bots} 🤖)',
    chipReady: 'Ready to start',
    chipNeedName: 'Enter at least one name',
    factionRevolution: 'Rebels',
    factionRevolutionSub: 'Revolution',
    factionLoyalist: 'Loyalists',
    factionLoyalistSub: 'Regime',
    factionLion: 'The Lion',
    factionLionSub: 'Hidden',
    inputPlaceholder: 'Player {num} — empty = bot 🤖',
    errorNoName: 'Enter at least one player name',
    errorDuplicate: 'Names cannot repeat',
    errorBotNames: 'Not enough bot names — change some names',
    startWithBots: 'Start game — {humans} humans & {bots} bots',
    startAllHuman: 'Start game — {count} players',
    startDisabled: 'Enter at least one player name',
  },

  play: {
    turnIndicator: 'Local play — turn: {name}',
    robotsVoting: '🤖 Bots are voting...',
    botThinking: '🤖 {name} is thinking...',
    presidentLabel: 'President:',
    councilLabel: 'Council:',
    nominationHeading: 'Choose the Council President',
    nominationHint: 'Only highlighted players can be nominated. The previous president and council president are ineligible this round.',
    votingPrefix: 'Voting:',
    vetoTitle: 'Veto',
    vetoSubtitle: 'The Council President requests a veto',
    vetoApprove: 'Approve',
    vetoReject: 'Reject',
  },

  passDevice: {
    chip: 'Local Play',
    passTo: 'Pass the device to',
    warning: 'Make sure no one else can see the screen',
    confirmBtn: "I'm {name} — I have the device",
    readyBtn: "I'm ready — show my role",
  },

  night: {
    chip: 'Secret Meeting',
    greeting: 'Welcome',
    revealInstruction: 'Make sure no one is watching, then reveal your identity.',
    revealBtn: 'Reveal my identity',
    roleDesc: {
      opposition: "You are with the revolution. You know no one. Vote wisely, and expose the Lion before he reaches power.",
      loyalist: 'You are loyal to the regime. You know the other loyalists and the Lion. Pass oppressive measures and protect the Lion.',
      hidden_lion: 'You are the Hidden Lion. Hide among the rebels until you reach the Council presidency.',
    },
    alliesLion: 'Your loyalists know you',
    alliesLoyalist: 'Your regime allies',
    continueBtn: 'Hide & continue',
  },

  voting: {
    eyebrow: 'Vote on the Government',
    president: 'President',
    council: 'Council President',
    submit: 'Cast vote',
    waiting: 'Waiting for the other votes...',
    approve: 'Approve',
    disapprove: 'Reject',
  },

  legislative: {
    eyebrow: 'Legislative Session',
    presidentTitle: 'You are the President — discard a card',
    presidentInstruction: 'Choose a card to discard. The remaining two pass to the Council President.',
    discardBtn: 'Discard card',
    pickCardBtn: 'Pick a card',
    councilTitle: 'You are the Council President — enact a card',
    councilInstruction: 'Choose the card to discard — the other one becomes law.',
    discardLabel: 'Discard:',
    enactLabel: 'Enact:',
    cardGreen: "People's Demand",
    cardRed: 'Oppressive Measure',
    enactBtn: 'Enact the law',
    vetoBtn: 'Propose veto',
    vetoHint: 'The veto unlocks after 5 oppressive measures. It needs the president’s approval.',
    waiting: 'The President and Council President are deciding...',
  },

  executive: {
    eyebrow: 'Presidential Power',
    resultEyebrow: 'Investigation Result',
    investigateTitle: 'Loyalty Investigation',
    investigateDesc: 'Choose a player to see their party affiliation (revolution / regime). You may tell the truth or lie about what you saw.',
    specialTitle: 'Special Election',
    specialDesc: 'Choose a player to be the next president. After their round, the presidency returns to its normal order.',
    peekTitle: 'Agenda Peek',
    peekDesc: 'Look at the next three cards in the draw pile, in order.',
    executeTitle: 'Arrest',
    executeDesc: 'Choose a player to arrest. If they are the Hidden Lion, the revolution wins instantly. Otherwise, they leave the game.',
    presidentActing: 'President {name} is exercising their power...',
    investigationHint: 'This information is for the president only. You may lie or tell the truth to the other players.',
    peekBtn: 'View the cards',
    peekLoading: 'Revealing...',
    hintExecute: "Choose a player to arrest. You can't target yourself or arrested players.",
    hintInvestigate: "Choose a player to secretly reveal their party affiliation.",
    hintSpecial: 'Choose a player from the highlighted ones.',
    executeTarget: 'Arrest {name}',
    chooseTarget: 'Choose {name}',
    chooseDefault: 'Choose a player',
  },

  gameOver: {
    eyebrow: 'Game Over',
    revolutionWon: 'The Revolution Triumphs',
    regimeWon: 'The Regime Prevails',
    revealTitle: 'Identities Revealed',
    playAgain: 'New game',
    home: 'Home',
  },

  roleCard: {
    identityLabel: 'SECRET IDENTITY',
    opposition: { title: 'Rebel', team: 'Team Revolution', blurb: 'Vote wisely. Build the state. Expose the Lion.' },
    loyalist: { title: 'Loyalist', team: 'Team Regime', blurb: 'You know your allies. Pass the chaos. Protect the Lion.' },
    hidden_lion: { title: 'The Hidden Lion', team: 'Team Regime', blurb: 'Hide among the rebels until the mask reaches power.' },
  },

  cardBack: {
    top: 'Secret Identity',
    bottom: 'Transitional National Council',
  },

  playerCircle: {
    centerLabel: 'TABLE OF POWER',
    youSuffix: '(you)',
    presidentBadge: 'President',
    councilBadge: 'Council',
    ineligible: 'Ineligible',
    ineligibleTitle: 'Ineligible this round',
    arrestedTitle: 'Arrested',
    nominateTitle: 'Nominate {name}',
    pickLegend: 'Tap to choose',
  },

  board: {
    thawraTitle: 'Revolutionary Track',
    thawraSubtitle: "People's demands — 5 end the conflict",
    nizamTitle: 'Oppression Track',
    nizamSubtitle: 'Regime measures — 6 restore the dictatorship',
    drawPile: 'Draw pile',
    discardPile: 'Discard pile',
    assembly: 'SYRIAN YOUTH ASSEMBLY',
    victory: 'Victory',
    dictatorship: 'Dictatorship',
    powerPeek: 'Agenda peek',
    powerArrest: 'Arrest',
    powerArrestVeto: 'Arrest + veto',
    powerInvestigate: 'Investigate',
    powerSpecial: 'Special election',
    thawraFooter: "People's Assembly — Proof of Awareness",
    nizamFooter: "People's Council — Crushing Dissent",
    chaosEyebrow: 'Chaos Tracker',
    chaosCountdown: '{count} rounds until chaos',
    chaosActive: 'Chaos unleashed!',
  },

  chat: {
    header: 'Chat',
    empty: 'No messages yet',
    you: 'You',
    placeholder: 'Type a message...',
    arrested: "You've been arrested — you can't write",
  },

  modal: {
    close: 'Close',
  },

  mute: {
    mute: 'Mute sound',
    unmute: 'Unmute sound',
  },

  lobby: {
    eyebrow: 'The Room',
    heading: 'Play Online',
    btnCreate: 'Create a new room',
    btnCreateHint: "You're the host — share the code with friends",
    btnJoin: 'Join a room',
    btnJoinHint: 'Enter a room code to join',
    createEyebrow: 'Create Room',
    createHeading: 'Create a Room',
    nameLabel: 'Your name',
    namePlaceholder: 'Enter your name...',
    errorNoName: 'Enter your name',
    btnStartRoom: 'Start the room',
    joinEyebrow: 'Join',
    joinHeading: 'Join a Room',
    codeLabel: 'Room code',
    codePlaceholder: 'A3X9K7',
    errorNoCode: 'Enter the room code (6 characters)',
    btnJoinRoom: 'Join the room',
  },

  online: {
    connecting: 'Connecting...',
    backToLobby: 'Back to lobby',
    waitingRoom: 'Waiting Room',
    roomCode: 'Room code',
    roomCodeHint: 'Share this code with your friends',
    playersLabel: 'Players ({count}/10)',
    hostBadge: 'Host',
    youBadge: 'You',
    startBtn: 'Start game',
    needMore: 'Need {count} more players',
    waitingForHost: 'Waiting for the host to start the game...',
    waitingForNomination: '{name} is choosing the Council President...',
    vetoTitle: 'Veto',
    vetoSubtitle: 'The Council President requests a veto on both bills',
    vetoApprove: 'Approve the veto',
    vetoReject: 'Reject — a bill must be enacted',
    vetoWaitingTitle: 'The Council President requests a veto...',
    vetoWaitingSubtitle: "Waiting for the president's decision",
    disconnected: 'Connection to the host was lost',
  },

  rules: {
    heading: 'How to Play',
    sections: [
      {
        title: 'The Setting',
        body: 'After the collapse of the Assad family regime in 2024, in a sealed secret hall in Damascus, an elite of revolutionary and opposition leaders gathers to lay the cornerstone of a free Syria. But the Hidden Lion lurks among them, disguised behind a false mask.',
      },
      {
        title: 'The Teams',
        body: "Team Revolution (the majority): the largest group; they don't know each other. They win by enacting 5 People's Demands or by arresting the Hidden Lion.\n\nTeam Regime (the minority): they know each other, led by the disguised Hidden Lion. They win by enacting 6 Oppressive Measures, or if the Lion is elected Council President after 3 or more measures have been enacted.",
      },
      {
        title: 'The Round — Three Phases',
        body: '1. Elections: the acting president nominates a Council President, then all players vote (approve/reject) on the government.\n\n2. Legislative session: the president draws 3 cards, discards one, and passes the rest to the Council President, who enacts one as law.\n\n3. Executive action: if an enacted oppressive measure grants a power, the president uses it before the next round begins.',
      },
      {
        title: 'Presidential Powers',
        body: "Loyalty Investigation: the president secretly sees a player's party affiliation.\nAgenda Peek: the president sees the next three cards in the draw pile.\nSpecial Election: the president chooses who becomes the next president.\nArrest: the president removes a player from the game — if it's the Hidden Lion, the rebels win.",
      },
      {
        title: 'The Chaos Tracker',
        body: 'If the players reject 3 governments in a row, chaos reigns. The top bill of the draw pile is revealed and enacted immediately, and the tracker resets to zero.',
      },
      {
        title: 'The Veto',
        body: 'After 5 oppressive measures are enacted, the Council President may propose rejecting both bills. If the president agrees, the government fails and the chaos tracker advances. If they refuse, the Council President must enact one of them.',
      },
      {
        title: 'Etiquette',
        body: 'Lying is allowed and encouraged. Arrested players stay permanently silent. Hidden cards may never be shown to prove innocence — trust is built through words and deeds alone.',
      },
    ],
    distributionTitle: 'Role Distribution',
    tablePlayers: 'Players',
    tableRevolution: 'Revolution',
    tableLoyalists: 'Loyalists',
    tableLion: 'The Lion',
  },

  glossary: {
    eyebrow: 'Transitional National Council Edition — Damascus 2024',
    heading: 'Lexicon of Power',
    subheading: 'A guide to political terms and concepts',
    entries: [
      {
        term: 'The Social Contract',
        desc: "An agreement in which individuals surrender part of their freedoms to a higher authority in exchange for security and rights. The revolution sees it as a 'citizenship contract'; the regime sees it as 'security in exchange for obedience'.",
      },
      {
        term: 'Transitional Justice',
        desc: 'Judicial and other measures for confronting a legacy of grave human-rights violations. The revolution sees it as a necessity; the regime sees it as political revenge.',
      },
      {
        term: 'National Sovereignty',
        desc: "A state's absolute authority to govern itself without external interference. Often used as cover for rejecting any outside oversight.",
      },
      {
        term: 'The Deep State',
        desc: 'Informal alliances and interest networks inside state institutions (army, intelligence, judiciary, bureaucracy) operating independently of the elected leadership.',
      },
      {
        term: 'Political Sectarianism',
        desc: "Exploiting religious or sectarian identities for political gain, turning the conflict from 'programs and rights' into 'existence and identities'.",
      },
      {
        term: 'Bureaucracy',
        desc: 'An administrative system built on rigid rules and hierarchy. A double-edged sword: it guarantees order but can paralyze achievement.',
      },
      {
        term: 'Technocracy',
        desc: 'Government by competence, where specialists (scientists, engineers, economists) hold office instead of party politicians.',
      },
      {
        term: 'Civil Society',
        desc: 'The public sphere between the state and the family (unions, associations, parties, organizations). Essential to democracy because it watches power.',
      },
      {
        term: 'The Veto',
        desc: 'The legal power granted to a particular body to reject or nullify legislation despite majority approval. It blocks a decision rather than reversing it.',
      },
    ],
    footer: 'Document classification: Top Secret / Leadership use only',
  },

  contact: {
    heading: 'Contact Us',
    intro: 'Found a problem in the game, have a suggestion, or just a kind word? Send your message here and it will reach us directly.',
    nameLabel: 'Name',
    namePlaceholder: 'Your name',
    emailLabel: 'Email',
    emailPlaceholder: 'you@example.com',
    subjectLabel: 'Subject',
    subjectPlaceholder: 'Write a short subject',
    messageLabel: 'Message',
    messagePlaceholder: 'Write your message here…',
    submit: 'Send message',
    defaultSubject: 'Contact from The Hidden Lion game',
    sentNotice: 'Your mail app has opened — finish sending from there.',
    directPrefix: 'Or email us directly at',
  },

  privacy: {
    heading: 'Privacy',
    intro: "Your privacy isn't a footnote — it's the foundation of the game. Here is what we promise, plainly:",
    sections: [
      {
        title: 'No personal data',
        body: 'No accounts, no names, no cookies, and nothing that identifies you. We use a privacy-friendly analytics tool (Vercel) — cookieless and anonymous — to see how many games are played and which pages are used. It records only aggregate, non-personal numbers (such as visit counts and a general country/device breakdown), never linked to you as an individual. What you play stays between you and the people at your device.',
      },
      {
        title: 'Free today and tomorrow',
        body: 'The game is completely free and will never become paid. No in-game ads, no purchases, no subscriptions. It is a gift to Arab players, and it will stay that way.',
      },
      {
        title: 'An independent project',
        body: 'We are not part of any company or commercial entity. This is a personal open-source project, built out of love for strategy games and the Arabic language, with no ties to for-profit parties.',
      },
      {
        title: 'Online play',
        body: 'When you use online mode, your device connects directly to the other players’ devices via peer-to-peer technology. Your data never passes through our servers, and we record no conversations or results.',
      },
    ],
  },

  terms: {
    heading: 'Terms of Use',
    intro: 'The Hidden Lion is an open work under a Creative Commons license. You may play, share, and redistribute it freely, provided you respect the license terms below.',
    attributionTitle: 'Attribution',
    attributionPrefix: 'Notice: The Hidden Lion is a thematic re-imagining of the game',
    attributionGame: 'Secret Hitler',
    attributionSuffix: 'by its designers (Boxleiter, Maranges, & Schubert).',
    attributionLicense: 'This work is licensed under CC BY-NC-SA 4.0 and is available for sharing and non-commercial use only.',
    ccAriaLabel: 'Creative Commons license CC BY-NC-SA 4.0',
    ccBadgeAlt: 'CC BY-NC-SA 4.0',
    ccTitle: 'What does the Creative Commons license mean?',
    ccItems: [
      { label: 'BY — Attribution', desc: 'You may use and share the work, provided you credit the original source and link to the license.' },
      { label: 'NC — Non-Commercial', desc: 'This work may not be used for any commercial or for-profit purpose.' },
      { label: 'SA — Share-Alike', desc: 'If you modify or build upon the work, you must distribute the new work under the same license.' },
    ],
    ethicsTitle: 'Fair Play',
    ethicsBody: 'By using this game you agree to respect other players and honor the spirit of fair play. Lying is part of the game — abuse is not.',
  },

  stats: {
    title: "This Device's Record",
    played: 'Games played',
    revolutionWins: 'Revolution wins',
    regimeWins: 'Regime wins',
    lastGames: 'Recent games',
    lionWas: 'The Lion was: {name}',
    deviceRecord: "This device's record: Revolution {revolution} — Regime {regime}",
  },
};

export default dictionary;
