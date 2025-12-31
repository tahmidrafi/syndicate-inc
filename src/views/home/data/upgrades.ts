// ═══ UPGRADES START ═══
import Decimal from 'break_infinity.js';
import { UpgradeDef } from '../types';

// Sequence order for unlocking (index = unlock order)
export const UPGRADE_SEQUENCE = [
    // Tier 1
    1, 2, 3, 4, 37, 5, 6, 7, 8, 38, 9, 10, 11, 12, 39,
    // Tier 2  
    13, 14, 15, 16, 40, 17, 18, 19, 20, 41, 21, 22, 23, 24, 42,
    // Tier 3
    25, 26, 27, 28, 43, 29, 30, 31, 32, 44, 33, 34, 35, 36, 45,
    // Final globals
    46, 47, 48
];

export const UPGRADE_DATA: UpgradeDef[] = [

    { id: 1, ventureId: 1, name: 'New Expiration Labels', cost: new Decimal(250_000), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Sticky and misleading.' },
    { id: 2, ventureId: 2, name: 'Better Glue', cost: new Decimal(500_000), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'It holds... mostly.' },
    { id: 3, ventureId: 3, name: 'UV Lights', cost: new Decimal(1e6), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Grow faster.' },
    { id: 4, ventureId: 4, name: 'Baseball Bats', cost: new Decimal(5e6), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Wooden persuasion.' },
    { id: 5, ventureId: 5, name: 'Cutting Agents', cost: new Decimal(10e6), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Stretch the product.' },
    { id: 6, ventureId: 6, name: 'Shipping Containers', cost: new Decimal(25e6), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Lost at sea.' },
    { id: 7, ventureId: 7, name: 'Weighted Dice', cost: new Decimal(500e6), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Luck favors the house.' },
    { id: 8, ventureId: 8, name: 'Extra Spin Cycle', cost: new Decimal(10e9), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Squeaky clean cash.' },
    { id: 9, ventureId: 9, name: 'Velvet Rope Access', cost: new Decimal(50e9), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Exclusive clientele.' },
    { id: 10, ventureId: 10, name: 'Discord Shills', cost: new Decimal(250e9), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'To the moon! 🚀' },
    { id: 11, ventureId: 11, name: 'Campaign Donations', cost: new Decimal(1e12), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Democracy in action.' },
    { id: 12, ventureId: 12, name: 'Puppet Politicians', cost: new Decimal(20e12), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Dancing on strings.' },
    { id: 13, ventureId: null, name: 'Burner Phones', cost: new Decimal(50e12), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Untraceable comms.' },

    { id: 14, ventureId: 1, name: 'School Lunch Contract', cost: new Decimal(100e12), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: "They won't notice." },
    { id: 15, ventureId: 2, name: 'Fake Certificates', cost: new Decimal(500e12), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Genuine Italian leather.' },
    { id: 16, ventureId: 3, name: 'Hydroponics System', cost: new Decimal(1e15), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Water cooled.' },
    { id: 17, ventureId: 4, name: 'Local Police Bribe', cost: new Decimal(2e15), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Look the other way.' },
    { id: 18, ventureId: 5, name: 'Fast Boats', cost: new Decimal(5e15), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Import logistics.' },
    { id: 19, ventureId: 6, name: 'Customs Override', cost: new Decimal(7e15), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Green lane.' },
    { id: 20, ventureId: 7, name: 'Card Counting AI', cost: new Decimal(10e15), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Beat the players.' },
    { id: 21, ventureId: 8, name: 'Shell Company Network', cost: new Decimal(20e15), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Layers of legitimacy.' },
    { id: 22, ventureId: 9, name: 'NDAs & Lawyers', cost: new Decimal(50e15), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Quick settlements.' },
    { id: 23, ventureId: 10, name: 'Influencer Pump', cost: new Decimal(100e15), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Viral marketing.' },
    { id: 24, ventureId: 11, name: 'Zoning Favors', cost: new Decimal(2e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Fast permits.' },
    { id: 25, ventureId: 12, name: 'Media Monopoly', cost: new Decimal(5e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Control the cycle.' },
    { id: 26, ventureId: null, name: 'Getaway Van', cost: new Decimal(7e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Quick exits.' },

    { id: 27, ventureId: 1, name: 'Dumpster Diving Team', cost: new Decimal(10e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Fresh from the bin.' },
    { id: 28, ventureId: 2, name: 'Canal Street Stall', cost: new Decimal(20e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Prime location.' },
    { id: 29, ventureId: 3, name: 'Discreet Packaging', cost: new Decimal(32e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Pizza delivery style.' },
    { id: 30, ventureId: 4, name: 'Insurance Policy', cost: new Decimal(50e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Faster collections.' },
    { id: 31, ventureId: 5, name: 'Private Airstrip', cost: new Decimal(75e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Flying high.' },
    { id: 32, ventureId: 6, name: 'Conflict Zone Demand', cost: new Decimal(100e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Selling to both sides.' },
    { id: 33, ventureId: 7, name: 'VIP Whale Program', cost: new Decimal(200e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Champagne and regret.' },
    { id: 34, ventureId: 8, name: 'Offshore Accounts', cost: new Decimal(500e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Instant transfers.' },
    { id: 35, ventureId: 9, name: 'Celebrity Blackmail', cost: new Decimal(1e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Everyone has secrets.' },
    { id: 36, ventureId: 10, name: 'Exit Liquidity', cost: new Decimal(25e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Thanks for playing.' },
    { id: 37, ventureId: 11, name: 'No-Bid Contracts', cost: new Decimal(50e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Public-private partnership.' },
    { id: 38, ventureId: 12, name: 'World Bank Access', cost: new Decimal(100e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'The final lever.' },
    { id: 39, ventureId: null, name: 'Crooked Accountant', cost: new Decimal(200e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Creative numbers.' },

    { id: 40, ventureId: 1, name: 'Safe House Network', cost: new Decimal(300e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Hideouts everywhere.' },
    { id: 41, ventureId: 2, name: 'Police Scanner', cost: new Decimal(400e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Stay one step ahead.' },
    { id: 42, ventureId: 3, name: 'Senator on Payroll', cost: new Decimal(500e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Expedited approvals.' },
    { id: 43, ventureId: 4, name: 'International Syndicate', cost: new Decimal(600e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Global reach.' },
    { id: 44, ventureId: 5, name: 'Private Army', cost: new Decimal(700e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Muscle for hire.' },
    { id: 45, ventureId: 6, name: 'Intelligence Agency Mole', cost: new Decimal(800e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Eyes everywhere.' },
    { id: 46, ventureId: 7, name: 'Swiss Vault', cost: new Decimal(900e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Untouchable reserves.' },
    { id: 47, ventureId: 8, name: 'New Identity', cost: new Decimal(10e24), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Disappearing act.' },
    { id: 48, ventureId: 9, name: 'Puppet Master', cost: new Decimal(1e27), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Pull all strings.' },
    { id: 49, ventureId: 10, name: 'Deepfake Videos', cost: new Decimal(5e27), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Seeing is no longer believing.' },
    { id: 50, ventureId: 11, name: 'Supreme Court Justice', cost: new Decimal(25e27), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Justice for sale.' },
    { id: 51, ventureId: 12, name: 'Central Bank Insider', cost: new Decimal(100e27), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Print money legally.' },
    { id: 52, ventureId: null, name: 'Satellite Network', cost: new Decimal(250e27), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Global surveillance.' },

    { id: 53, ventureId: 1, name: 'Bioweapon Strain', cost: new Decimal(500e27), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Engineered to expire you.' },
    { id: 54, ventureId: 2, name: 'Counterfeit Currency', cost: new Decimal(1e30), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'The real fake money.' },
    { id: 55, ventureId: 3, name: 'Cartel Alliance', cost: new Decimal(5e30), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Plata o plomo.' },
    { id: 56, ventureId: 4, name: 'Private Prison Contract', cost: new Decimal(25e30), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Crime pays both ways.' },
    { id: 57, ventureId: 5, name: 'Submarine Fleet', cost: new Decimal(50e30), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Undetectable imports.' },
    { id: 58, ventureId: 6, name: 'Nuclear Profiteering', cost: new Decimal(1e42), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Selling the unthinkable.' },
    { id: 59, ventureId: 7, name: 'Rigged Lottery', cost: new Decimal(5e42), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'The only sure bet.' },
    { id: 60, ventureId: 8, name: 'Federal Reserve Tap', cost: new Decimal(25e42), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Infinite clean money.' },
    { id: 61, ventureId: 9, name: 'Billionaire Auction', cost: new Decimal(50e42), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Everything has a price.' },
    { id: 62, ventureId: 10, name: 'Quantum Heist AI', cost: new Decimal(100e42), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Unhackable hacker.' },
    { id: 63, ventureId: 11, name: 'Constitutional Amendment', cost: new Decimal(250e42), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Rewrite the rules.' },
    { id: 64, ventureId: 12, name: 'Global Currency Control', cost: new Decimal(500e42), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Own the money itself.' },
    { id: 65, ventureId: null, name: 'Orbital Station', cost: new Decimal(1e45), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Above all laws.' },

    { id: 66, ventureId: 1, name: 'Plague Inc. License', cost: new Decimal(5e45), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Patient zero is profit.' },
    { id: 67, ventureId: 2, name: 'Art Forgery Syndicate', cost: new Decimal(10e45), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Masterpieces on demand.' },
    { id: 68, ventureId: 3, name: 'Planetary Grow Op', cost: new Decimal(25e45), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Space weed is legal.' },
    { id: 69, ventureId: 4, name: 'Mercenary Nation', cost: new Decimal(100e45), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Borders are suggestions.' },
    { id: 70, ventureId: 5, name: 'Interstellar Trade', cost: new Decimal(250e45), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Smuggling across galaxies.' },
    { id: 71, ventureId: 6, name: 'Asteroid Mining Rights', cost: new Decimal(500e45), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Infinite raw materials.' },
    { id: 72, ventureId: 7, name: 'Reality TV Empire', cost: new Decimal(750e45), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Everyone watches the house win.' },
    { id: 73, ventureId: 8, name: 'Time Zone Arbitrage', cost: new Decimal(1e48), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Clean yesterday, dirty tomorrow.' },
    { id: 74, ventureId: 9, name: 'Clone Army MLM', cost: new Decimal(5e48), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Your downline is literally you.' },
    { id: 75, ventureId: 10, name: 'Neural Net Manipulation', cost: new Decimal(15e48), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Hack the human brain.' },
    { id: 76, ventureId: 11, name: 'One World Government', cost: new Decimal(50e48), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Democracy was expensive.' },
    { id: 77, ventureId: 12, name: 'Galactic Empire', cost: new Decimal(100e48), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Rule everything, everywhere.' },
    { id: 78, ventureId: null, name: 'Dyson Sphere', cost: new Decimal(250e48), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Harness a star.' },

    { id: 79, ventureId: null, name: 'Multiverse Portal', cost: new Decimal(500e48), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Steal from yourself.' },
    { id: 80, ventureId: null, name: 'Time Machine', cost: new Decimal(1e51), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Already did this yesterday.' },
    { id: 81, ventureId: null, name: 'Reality Engine', cost: new Decimal(1e54), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Write your own physics.' },
    { id: 82, ventureId: null, name: 'Omniscience', cost: new Decimal(1e60), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'You already won.' },
]
