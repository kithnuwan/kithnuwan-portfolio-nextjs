// Logos are in /public/assets/logos, shown in one colour. [name, file, width, height of the file]
const GROUPS = [
  ['Meeting rooms', [
    ['Microsoft Teams'], // the logo file we have is a certification badge, so the name is set in text
    ['Zoom', 'zoom', 502, 160], ['Yealink', 'yealink', 640, 135], ['Poly', 'poly', 367, 160],
    ['Logitech', 'logitech', 526, 160], ['Kramer', 'kramer', 209, 64],
  ]],
  ['Audio and control', [
    ['Q-SYS', 'q-sys', 640, 79], ['Extron', 'extron', 553, 116], ['Crestron', 'crestron', 640, 74], ['AMX', 'amx', 482, 160],
    ['Biamp', 'biamp', 500, 160], ['Shure', 'shure', 640, 118], ['Sennheiser', 'sennheiser', 640, 87], ['Dante', 'dante', 640, 149],
  ]],
  ['Broadcast and video', [
    ['Sony', 'sony', 640, 113], ['Panasonic', 'panasonic', 640, 99], ['Grass Valley', 'grass-valley', 640, 134], ['Ross Video', 'ross-video', 402, 160],
    ['Vizrt', 'vizrt', 263, 160], ['Blackmagic Design', 'blackmagic-design', 481, 160], ['BirdDog', 'birddog', 565, 160], ['NDI', 'ndi', 368, 160],
  ]],
];

// Same area for every logo, so wide and tall ones look the same size.
const shownWidth = (w, h) => Math.round(Math.min(150, Math.sqrt((3600 * w) / h)));

export default function Brands() {
  return (
    <section id="brands" className="band !pb-0">
      <h2 className="d2 rise">Brands I work with</h2>
      <div className="brands">
        {GROUPS.map(([group, brands]) => (
          <div key={group} className="brand-group rise">
            <h3>{group}</h3>
            <ul>
              {brands.map(([name, file, w, h]) => (
                <li key={name}>
                  {file
                    ? <img src={`/assets/logos/${file}.png`} alt={name} width={w} height={h} style={{ width: shownWidth(w, h) }} loading="lazy" />
                    : name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
