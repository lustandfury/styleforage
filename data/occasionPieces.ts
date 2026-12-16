function reiss(name: string, style: string, code: string, note: string) {
  return {
    name, note, retailer: 'Reiss',
    image: `/images/occasion-picks/${code}.webp`,
    href: `https://www.reiss.com/ca/en/style/${style}/${code.toLowerCase()}`,
  };
}

export const tripPieces = [
  reiss('Cherry-red crewneck', 'sv111881', 'G41248', 'Wear the red knit on the flight to save space in your bag.'),
  reiss('Navy wide-leg trousers', 'su751956', 'H48765', 'An easy waistband for the flight, a clean drape for Milan.'),
  reiss('Leather loafers', 'su219395', '547989', 'A flat heel for Lisbon and a gold buckle for dinner.'),
];

function nextPick(name: string, style: string, code: string, note: string) {
  return {
    name, note, retailer: 'Next',
    image: `/images/occasion-picks/${code}.webp`,
    href: `https://www.nextdirect.com/ca/en/style/${style}/${code.toLowerCase()}`,
  };
}

export const resortPieces = [
  nextPick('White crochet kaftan', 'sv379346', 'Y99714', 'Wear the open crochet over a dark swimsuit so the pattern shows.'),
  nextPick('Polka-dot cami dress', 'su830864', 'W59407', 'The square neckline leaves room for a short gold chain.'),
  nextPick('Blue beach kaftan', 'sv387747', 'H56704', 'Pull it over swimwear for lunch and add a printed sun hat.'),
];

export const workPieces = [
  nextPick('Reiss Gabi stone blazer', 'su911035', 'Y33015', 'Leave the jacket open over a plain white crewneck.'),
  nextPick('Gabi slim suit trousers', 'su037202', 'G47601', 'Tuck in the tee so the matching waistband shows.'),
  nextPick('Rust bandana scarf', 'su817855', 'H85125', 'Fold it narrow and knot it to one side for a small flash of red.'),
];

export const giftPieces = [
  reiss('Pink ribbed wool scarf', 'su150075', 'Q71058', 'For your sister’s early train. Soft pink lifts her charcoal coat.'),
  reiss('Leather cardholder', 'su704487', 'H17111', 'For the traveller who keeps a transit card close at hand.'),
  reiss('Printed silk neck tie', 'su825680', 'W95889', 'For your friend with the black tote. Knot the print around one handle.'),
];

export const dinnerPieces = [
  reiss('Deep teal satin midi', 'su708052', 'G18067', 'Let the asymmetric drape be the focal point at dinner.'),
  reiss('Gold-tone hoops', 'su618263', 'F27994', 'A little light near the face against deep teal.'),
  reiss('Burgundy ankle boots', 'su773055', 'W67250', 'A wine-coloured boot peeks through the slit as you walk.'),
];
