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

const mensImage = (name: string) => `/images/occasion-picks/mens/${name}.jpg`;

export const mensKeynotePieces = [
  {
    name: 'Camel cashmere blazer', retailer: 'Reiss', image: mensImage('camel-blazer'),
    href: 'https://www.reiss.com/ca/en/style/su860680/v04976',
  },
  {
    name: 'Rust merino mock turtleneck', retailer: 'H&M', image: mensImage('rust-turtleneck'),
    href: 'https://www2.hm.com/en_ca/productpage.0527396001.html',
  },
  {
    name: 'Dark brown trousers', retailer: 'Style reference', image: mensImage('brown-trousers'),
    href: 'https://www.reiss.com/ca/en/style/su758969/w59029',
  },
];

export const mensTripPieces = [
  {
    name: 'Navy wool-cashmere overcoat', retailer: 'Quince', image: mensImage('navy-overcoat'),
    href: 'https://www.quince.com/ca/men/wool-cashmere-overcoat?color=melange-atlas-navy',
  },
  {
    name: 'Black cashmere turtleneck', retailer: 'Quince', image: mensImage('black-turtleneck'),
    href: 'https://www.quince.com/ca/men/cashmere/cashmere-turtleneck-sweater?color=black',
  },
  {
    name: 'Brandy leather penny loafers', retailer: 'Quince', image: mensImage('brandy-loafers'),
    href: 'https://www.quince.com/ca/men/calfskin-leather-penny-loafer?color=brandy',
  },
];

export const mensWorkPieces = [
  {
    name: 'Heather grey wool-cashmere overcoat', retailer: 'Quince', image: mensImage('grey-overcoat'),
    href: 'https://www.quince.com/ca/men/wool-cashmere-overcoat?color=heather-grey',
  },
  {
    name: 'Black button-down shirt', retailer: 'H&M', image: mensImage('black-shirt'),
    href: 'https://www2.hm.com/en_ca/productpage.1296209001.html',
  },
  {
    name: 'JARED SUN sunglasses', retailer: 'MOSCOT',
    image: 'https://moscot.com/cdn/shop/files/jared-sun-color-black-pos-2.jpg?v=1766592433&width=900',
    href: 'https://moscot.com/products/jared-sun?variant=42326683156542',
  },
];

export const mensGiftPieces = [
  {
    name: 'Beige mohair-blend polo sweater', retailer: 'H&M', image: mensImage('beige-mohair'),
    href: 'https://www2.hm.com/en_ca/productpage.1371618001.html',
  },
  {
    name: 'Dark brown tailored trousers', retailer: 'H&M', image: mensImage('brown-trousers'),
    href: 'https://www2.hm.com/en_ca/productpage.1316752002.html',
  },
  {
    name: 'Glenmorangie Original whisky', retailer: 'LCBO', image: mensImage('whisky'),
    href: 'https://www.lcbo.com/en/glenmorangie-original-highland-single-malt-scotch-38971',
  },
];
