/**
 * All portfolio copy. Pages and components only lay it out.
 *
 * Style: plain, first person, sentence-case titles, and year spans written
 * with a hyphen (2021-2024).
 */

import identity from '../design/identity.json';

/** Identity. Name, tagline, one-sentence bio and both site addresses are shared with Notes through design/identity.json. */
export const person = {
  ...identity,
  lead: 'I am a physicist. My doctorate was in high-performance computation for quantum-mechanical simulation. I now build cryptography and exchange systems in Rust, C++ and Fortran.',
  based: 'Canada',
};

export const facts: [label: string, value: string, note?: string][] = [
  ['Now', 'Stealth mode', 'Since September 2026'],
  ['Before', 'Engineering manager', 'Hibachi'],
  ['Doctorate', 'Physics', 'McGill, 2024'],
  ['Based', 'Canada'],
];

export const sections = [
  { id: 'profile', index: '01', title: 'Profile' },
  { id: 'experience', index: '02', title: 'Experience' },
  { id: 'research', index: '03', title: 'Research' },
  { id: 'notes', index: '04', title: 'Notes' },
  { id: 'contact', index: '05', title: 'Contact' },
] as const;

export const profile = {
  paragraphs: [
    'My doctoral research was in high-performance computation and the optimization of advanced quantum-mechanical simulations. It left me with in-depth technical knowledge of a wide range of physical, algorithmic and mathematical principles and innovations.',
    'Over my career I have developed research-grade proficiency in Rust, C++, Fortran and Python. The work at times involves collecting extensive (~TB) datasets and making efficient use of supercomputing resources, such as MPI, OpenMP, Tokio/Rayon and CUDA, to extract and analyse the relevant information from the resulting data.',
    'I currently focus my research on cryptography, atomic and statistical arbitrage, convex optimization, and network and graph theory.',
  ],
  skills: [
    ['Languages', ['Rust', 'Python', 'Fortran', 'C++']],
    ['Frameworks', ['UNIX (Ubuntu, CentOS, macOS)', 'ZFS', 'HDF5', 'OpenMP', 'MPI', 'CUDA', 'Tokio', 'Rayon']],
    ['DevOps', ['Docker', 'S3', 'CI/CD', 'Kubernetes', 'Codspeed']],
    ['Other', ['UI/UX design', 'System architecture', 'HPC optimization', 'FPGA']],
  ] as [string, string[]][],
};

export type Role = {
  /** Display text: years joined by a hyphen. */
  when: string;
  /** Fractional years, for the span on the time axis. */
  from: number;
  to: number;
  kind?: 'now' | 'study';
  what: string;
  /** Optional. */
  who?: string;
  note?: string;
  body?: string[];
  facts?: [string, string][];
  results?: string[];
  open?: boolean;
};

/** Time axis shared by every span in the ledger. */
export const timeline = { from: 2015, to: 2027, marks: [2015, 2021, 2027] };

export const roles: Role[] = [
  {
    when: '2026-now',
    from: 2026.7,
    to: 2027,
    kind: 'now',
    open: true,
    what: 'Stealth mode',
    facts: [['Dates', 'September 2026 to now']],
  },
  {
    when: '2025-2026',
    from: 2025.5,
    to: 2026.7,
    what: 'Engineering manager',
    who: 'Hibachi',
    note: 'Head of backend engineering',
    body: [
      'I managed all backend divisions and was chief systems designer for exchange operations, ZK verification and blockchain settlement. I led the design and implementation of native protocol vaults and of institution-grade upgrades to latency and trade execution, and developed new approaches to extending the DEX to new asset classes.',
    ],
    facts: [
      ['Dates', 'July 2025 to September 2026'],
      ['Stack', 'Rust \u00b7 EVM \u00b7 FX \u00b7 DEX \u00b7 Cryptography \u00b7 ZK'],
    ],
  },
  {
    when: '2024-2025',
    from: 2024.92,
    to: 2025.5,
    what: 'Head of research',
    who: 'Warlock Labs',
    note: 'Led cryptoeconomics research and design',
    body: ['I led the research division in researching, developing and implementing algorithmic strategies in cryptography, convex optimization, network theory and more.'],
    facts: [
      ['Dates', 'December 2024 to July 2025'],
      ['Stack', 'Rust \u00b7 Ethereum Mainnet \u00b7 Cryptography \u00b7 DeFi'],
    ],
  },
  {
    when: '2024',
    from: 2024.42,
    to: 2024.92,
    what: 'Senior research engineer',
    who: 'Warlock Labs',
    note: 'Led cryptoeconomics research and design',
    body: ['I researched and developed strategies for reintermediating MEV and OEV, new statistical and atomic arbitrage strategies, liquidation detection, and cryptography.'],
    facts: [
      ['Dates', 'June 2024 to December 2024'],
      ['Stack', 'Rust \u00b7 Ethereum Mainnet \u00b7 Cryptography \u00b7 DeFi'],
    ],
  },
  {
    when: '2023-2024',
    from: 2023,
    to: 2024.42,
    what: 'Product developer',
    who: 'Flojoy',
    note: 'Responsive and accessible visual programming interfaces',
    body: ['I brought an industry and research perspective on best practices and features for realistic customer use, as a replacement for LabVIEW.'],
    facts: [
      ['Dates', 'January 2023 to June 2024'],
      ['Stack', 'Python \u00b7 FastAPI \u00b7 Redis \u00b7 C++'],
    ],
  },
  {
    when: '2021-2024',
    from: 2021,
    to: 2024,
    kind: 'study',
    what: 'Doctorate, physics',
    who: 'McGill University',
    note: 'Theoretical and experimental condensed matter physics',
    body: ['My thesis developed new theoretical and computational approaches to understanding 2D materials through the lens of electron diffuse scattering.'],
    results: ['Summa cum laude', 'Invited peer reviewer for a collection of Nature journals', 'Fully funded for the duration of the research through a provincial excellence grant'],
  },
  {
    when: '2018',
    from: 2018.17,
    to: 2018.67,
    what: 'Research assistant',
    who: 'Brookhaven National Laboratory',
    note: 'Superconducting Magnet Division',
    body: [
      'I designed the dipole magnet now used in the Low Energy electron Cooling beamline upgrade to the Relativistic Heavy Ion Collider (RHIC), which cut the power used to cool relativistic particles by more than 30%. I also designed and simulated the measurement magnet now used in the High Luminosity upgrade to the Large Hadron Collider (HL-LHC) at CERN, affording more than a 20% increase in magnetic sensitivity.',
    ],
    facts: [
      ['Dates', 'March 2018 to August 2018'],
      ['Stack', 'Opera \u00b7 Roxy \u00b7 C++ \u00b7 Python'],
    ],
  },
  {
    when: '2017',
    from: 2017.42,
    to: 2017.67,
    what: 'Research assistant',
    who: 'Korea Advanced Institute of Science and Technology',
    note: 'Center for Axion Precision Physics',
    body: ['I designed, simulated and manufactured a high Q-factor RF cavity for cryogenic use in the Axion Dark Matter eXperiment (ADMX) collaboration, with participants in Korea, the USA and at CERN.'],
    facts: [
      ['Dates', 'June 2017 to August 2017'],
      ['Stack', 'Comsol \u00b7 Ansys \u00b7 C++ \u00b7 Python'],
    ],
  },
  {
    when: '2015-2019',
    from: 2015,
    to: 2019,
    kind: 'study',
    what: 'BS physics \u00b7 BS applied mathematics',
    who: 'Indiana University',
    note: 'Mathematical physics and computational approaches',
    body: [
      'In physics, with Honors, I focused on computational techniques and the theory needed to compute unknown quantities.',
      'In applied mathematics I focused on analytics and computational differential geometry, with applications in field theory and algebra.',
    ],
    results: ['Dean\u2019s List every semester', 'Summa cum laude'],
  },
];

export type Piece = {
  slug: string;
  title: string;
  /** Publication source, shown under the plate. */
  source: string;
  note: string;
  image: { src: string; width: number; height: number; alt: string; onWhite: boolean };
  body: string[];
  facts: [string, string][];
  results?: string[];
  link: { label: string; href: string };
};

export const pieces: Piece[] = [
  {
    slug: 'many-coins-one-factor',
    title: 'Many coins, one factor: the October 10 crypto selloff',
    source: 'Uriel Research \u00b7 2026',
    note: 'On October 10, BTC lost 7.28% and SUI lost 23.68%, with all seven perps hitting their worst four-hour bar together. A public-data PCA separates the shared move from the gap.',
    image: { src: '/images/research/pca.webp', width: 2064, height: 1140, alt: 'Where each of the seven coins sits in factor space: the trail of its loadings on the first two factors as a 30-day window rolls forward, with an ellipse drawn round each trail. BNB and HYPE range widely, and the other five sit close together.', onWhite: false },
    body: [
      'On October 10, 2025, every coin in this set sold off, but BTC\u2019s 7.28% loss and SUI\u2019s 23.68% loss are very different outcomes for what was plainly a shared event. Seven tickers can look like seven separate positions until their worst bar of the day arrives together, and we wanted to know how much risk those positions actually shared and what was left to account for a gap that large.',
      'We took four-hour returns for BTC, ETH, SOL, BNB, HYPE, XRP, and SUI from Hyperliquid\u2019s public API, giving us 318 returns per coin from September 1 through October 24. If the seven returns mostly share one movement, there should be one direction through the data that carries much more variation than the others. That is what the calculation finds: one direction carries 76.6% of the sample\u2019s standardised return variance, meaning variation after each coin is put on its own volatility scale.',
      'Every coin loads positively on that direction, and when we project the October 10 returns onto it, the worst four-hour bar stands out immediately. The common direction captures much of the selloff, but it does not give BTC and SUI the same loss, so the differences between their returns remain part of the question throughout.',
    ],
    facts: [
      ['Role', 'Author'],
      ['Published', '2026-10-04'],
      ['Stack', 'Rust'],
    ],
    link: { label: 'Read the article', href: 'https://uriel.xyz/research/pca-market-structure' },
  },
  {
    slug: 'sylow',
    title: 'Sylow',
    source: 'Rust \u00b7 Cryptography',
    note: 'A Rust library for elliptic curve cryptography on the BN254 curve.',
    image: { src: '/images/research/sylow.webp', width: 2028, height: 1084, alt: 'The cover of the Sylow developer guide.', onWhite: false },
    body: [
      'Sylow (\u02c8sy\u02d0l\u0254v) is a Rust library for elliptic curve cryptography, built for the BN254 (alt-bn128) curve. It implements finite fields, elliptic curve groups and pairing-based cryptography, for use in blockchains, zero-knowledge proofs and other cryptographic systems.',
    ],
    facts: [
      ['Role', 'Lead architect and developer'],
      ['Duration', '6 months'],
      ['Stack', 'Rust \u00b7 Cryptography \u00b7 SecOps \u00b7 HPC'],
    ],
    results: [
      'Optimal ate pairing in under 6 ms',
      'No critical vulnerabilities in the Rust or Solidity implementations, as reported by the Zellic and Least Authority audits',
      'Awarded an Arbitrum Stylus grant of $700k ARB for the Stylus SDK',
    ],
    link: { label: 'View the code', href: 'https://github.com/warlock-labs/sylow/tree/main' },
  },
  {
    slug: 'polarons',
    title: 'A momentum-resolved view of polaron formation in materials',
    source: 'npj Comput. Mater. 10, 178 \u00b7 2024',
    note: 'An ab-initio method for the phonon contribution to polaron formation, comparable directly with experiment.',
    image: { src: '/images/research/npjcomp_mat.webp', width: 2400, height: 1513, alt: 'Diffuse scattering signatures of electron and hole polarons in lithium fluoride.', onWhite: true },
    body: [
      'An ab-initio computational methodology for interrogating the phonon contribution to polaron formation in real materials is developed that can be directly compared to experiment. Using LiF as an example, we show that the recent ab-initio theory of Sio et al. [PRL 122, 246403 (2019)] makes predictions of the momentum- and branch dependent phonon amplitudes in polaron quasiparticles that are testable using ultrafast electron diffuse scattering (UEDS) and related techniques.',
      'The large electron polaron in LiF has UEDS signatures that are qualitatively similar to those expected from a simple isotropic strain field model, but the small hole polaron exhibits a profoundly anisotropic UEDS pattern that is in poor agreement with an isotropic strain field. We also show that these polaron diffuse scattering signatures are directly emblematic of the underlying polaron wavefunction. The combination of new time and momentum resolved experimental probes of nonequilibrium phonons with novel computational methods promises to complement the qualitative results obtained via model Hamiltonians with a first principles, material-specific quantitative understanding of polarons and their properties.',
    ],
    facts: [
      ['Role', 'Lead researcher'],
      ['Duration', '1 year'],
      ['Stack', 'Fortran \u00b7 C++ \u00b7 Python'],
    ],
    link: { label: 'Read the paper', href: 'https://www.nature.com/articles/s41524-024-01347-x' },
  },
  {
    slug: 'chiral-phonons',
    title: 'Ultrafast phonon diffuse scattering as a tool for observing chiral phonons in monolayer hexagonal lattices',
    source: 'Phys. Rev. B 107, 214306 \u00b7 2023',
    note: 'The theoretical framework for observing chiral phonon emission directly.',
    image: { src: '/images/research/prb.webp', width: 628, height: 506, alt: 'Band structure, valleys and the scattering geometry of a monolayer hexagonal lattice.', onWhite: true },
    body: [
      'At the 2D limit, hexagonal systems such as monolayer transition metal dichalcogenides (TMDs) and graphene exhibit unique coupled spin and momentum-valley physics (valley pseudospin) owing to broken spatial inversion symmetry and strong spin-orbit coupling. Circularly polarized light provides the means for pseudospin-selective excitation of excitons (or electrons and holes) and can yield momentum-valley polarized populations of carriers that are the subject of proposed valleytronic applications.',
      'The chirality of these excited carriers has important consequences for the available relaxation/scattering pathways, which must conserve (pseudo)angular momentum as well as energy. One available relaxation channel that satisfies these constraints is coupling to chiral phonons. Here, we show that chiral carrier-phonon coupling following valley-polarized photoexcitation is expected to lead to a strongly valley-polarized chiral phonon distribution when this relaxation mechanism is dominant. This momentum valley phonon polarization is directly measurable using ultrafast phonon diffuse scattering techniques.',
    ],
    facts: [
      ['Role', 'Lead researcher'],
      ['Duration', '1 year'],
      ['Stack', 'Fortran \u00b7 Python'],
    ],
    link: { label: 'Read the paper', href: 'https://journals.aps.org/prb/abstract/10.1103/PhysRevB.107.214306' },
  },
  {
    slug: 'mos2',
    title: 'Direct view of phonon dynamics in atomically thin MoS\u2082',
    source: 'Nano Lett. 22, 4718 \u00b7 2022',
    note: 'The first observation of finite-momentum phonon dynamics in a 2D material, with novel theoretical developments explaining experimental observation.',
    image: { src: '/images/research/nanolett.webp', width: 576, height: 310, alt: 'Ultrafast electron diffuse scattering from monolayer molybdenum disulfide.', onWhite: true },
    body: [
      'Transition metal dichalcogenide monolayers and heterostructures are highly tunable material systems that provide excellent models for physical phenomena at the two-dimensional (2D) limit. While most studies to date have focused on electrons and electron-hole pairs, phonons also play essential roles. Here, we apply ultrafast electron diffraction and diffuse scattering to directly quantify, with time and momentum resolution, electron-phonon coupling (EPC) in monolayer molybdenum disulfide and phonon transport from the monolayer to a silicon nitride substrate.',
    ],
    facts: [
      ['Role', 'Lead researcher'],
      ['Duration', '2 years'],
    ],
    link: { label: 'Read the paper', href: 'https://pubs.acs.org/doi/10.1021/acs.nanolett.2c00850' },
  },
];

export const elsewhere: [string, string][] = [
  ['GitHub', 'https://github.com/trbritt'],
  ['LinkedIn', 'https://linkedin.com/in/trbritt'],
  ['ORCID', 'https://orcid.org/0000-0002-2617-8857'],
];

/** EmailJS settings for the contact form. These values are public by design. */
export const mail = {
  service: 'service_7j68kob',
  template: 'template_tetz7jn',
  key: 'SR-yfRRk2iss-w4qh',
  toName: 'Tristan Britt',
  toEmail: 'tristan.britt@mail.mcgill.ca',
} as const;
