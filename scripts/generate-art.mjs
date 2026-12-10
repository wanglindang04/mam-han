import { mkdirSync, writeFileSync } from "node:fs";
mkdirSync("public/art", { recursive: true });
const palettes = {
  valley: [
    "#e6efe3",
    "#c2d5b5",
    "#9bbfa5",
    "#6c9c7d",
    "#396f58",
    "#d2e3ca",
    "#e7d3a4",
  ],
  river: [
    "#e8f0eb",
    "#c1d9d0",
    "#9dbeb2",
    "#6c9f94",
    "#3d766c",
    "#bedbd6",
    "#ebd4b1",
  ],
  mountain: [
    "#f4ebdf",
    "#d6dac2",
    "#b5c7a9",
    "#84a48c",
    "#507b65",
    "#dce4ce",
    "#e9cfaa",
  ],
};
for (const [
  name,
  [sky, far, middle, near, dark, water, sand],
] of Object.entries(palettes)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 600" fill="none">
<title>${name === "valley" ? "Thung lũng mầm xanh" : name === "river" ? "Dòng sông bên đình trà" : "Những đỉnh núi xa"}</title>
<desc>Original vector illustration created for Mầm Hán. Mountains, bamboo, a tea pavilion and a winding river.</desc>
<defs><clipPath id="scene"><path d="M79 70C165-5 368 3 491 49C614 94 712 209 699 349C686 489 557 574 390 574C224 574 49 534 23 387C-3 240-8 145 79 70Z"/></clipPath></defs>
<g clip-path="url(#scene)">
<path fill="${sky}" d="M0 0h720v600H0z"/>
<circle cx="528" cy="112" r="47" fill="#f2cf9e"/>
<g fill="#fffdf5" opacity=".85"><path d="M92 109h122c-5-17-24-19-36-12-6-28-44-33-56-8-16-9-31 1-30 20Z"/><path d="M431 169h117c-8-15-24-17-37-10-6-23-37-29-49-7-18-7-31 3-31 17Z"/></g>
<path d="M-26 336L31 222L69 199L87 136L107 121L132 165L148 245L192 266L215 324L270 356Z" fill="${far}"/>
<path d="M187 354L235 276L253 170L275 131L292 124L316 162L333 276L351 299L378 364Z" fill="${far}"/>
<path d="M345 377L387 218L406 182L423 181L443 235L452 282L481 306L495 375Z" fill="${far}"/>
<path d="M477 373L508 259L527 220L541 152L560 139L580 174L591 265L631 332L672 385Z" fill="${far}"/>
<path d="M74 301L93 209L107 171L114 232L140 317ZM267 313L282 175L294 221L309 327ZM536 329L556 190L568 245L579 345Z" fill="${sky}" opacity=".45"/>
<path d="M-32 377L14 291L61 281L85 239L101 236L123 282L144 352L187 367L202 425L-32 450Z" fill="${middle}"/>
<path d="M325 445L353 339L373 309L382 249L405 220L427 242L451 347L480 362L511 449Z" fill="${middle}"/>
<path d="M511 449L553 326L576 306L596 238L614 225L635 251L649 355L700 395L735 470Z" fill="${middle}"/>
<path d="M368 377L396 266L404 254L413 316L434 386Z" fill="${far}"/>
<g fill="#fafcf5" opacity=".6"><path d="M-20 346c107-32 181-13 240 5s124 13 189-3c-53 35-122 40-202 21S59 357-20 370Z"/><path d="M422 304c113-17 188 6 308 0v14c-117 7-201-14-308-5Z"/></g>
<path d="M-12 413C113 348 208 393 271 410C364 436 436 367 519 391C608 416 688 426 738 393V608H-12Z" fill="${near}"/>
<path d="M-12 459C100 417 182 421 260 451C363 491 481 422 558 444C625 463 690 450 738 437V608H-12Z" fill="${dark}"/>
<path d="M323 385C297 419 281 430 337 449C411 474 449 474 414 499C385 519 304 536 262 608H539C589 554 539 519 480 498C422 477 449 467 393 444C334 420 339 406 354 388Z" fill="${sand}"/>
<path d="M335 386C309 416 304 430 358 449C439 478 476 483 439 510C412 530 359 551 337 608H497C541 560 508 531 458 512C400 490 437 473 380 450C326 428 333 411 346 387Z" fill="${water}"/>
<g stroke="#f6faf1" stroke-width="3" stroke-linecap="round" opacity=".6"><path d="M345 423l17 6m35 43 26 8m-10 49-29 16m38 11-21 12"/><path d="M417 589l36-20m-15-77 17 7"/></g>
<g transform="translate(120 317)"><path d="M-32 91L67 73L139 102L36 129Z" fill="#e0ce9e"/><path d="M1 30H88V94H1Z" fill="#e9d9b5"/><path d="M44 30H88V94H44Z" fill="#d0b789"/><path d="M-22 33C5 21 16 6 25-7H65C74 7 92 23 113 30L104 39H-17Z" fill="#3e6555"/><path d="M-22 33C9 28 27 14 45 0C66 21 86 29 113 30" stroke="#284d40" stroke-width="5" stroke-linecap="round"/><path d="M15 51H36V92H15Z" fill="#426652"/><path d="M55 49H75V70H55Z" fill="#f7e5b7" stroke="#997c54" stroke-width="3"/><path d="M65 49V70M55 59H75" stroke="#997c54" stroke-width="2"/><path d="M-3 95L18 91L38 99L16 104Z" fill="#b5bb93"/><path d="M94 38V57" stroke="#284d40" stroke-width="2"/><rect x="87" y="50" width="14" height="18" rx="6" fill="#cb7853"/><path d="M94 69V75" stroke="#c58e56" stroke-width="2"/></g>
<g fill="${dark}"><path d="M513 395l20-69 19 69h-12l17 30h-48l17-30ZM585 430l24-91 24 91h-15l21 32h-60l20-32ZM76 421l19-68 20 68h-13l18 26H71l18-26Z"/></g>
<g stroke="#c8d7ad" stroke-width="3" stroke-linecap="round" opacity=".6"><path d="M34 503l-6-13m8 12 4-16m532 29 6-16m-4 17-8-8m-370-29 3-14"/></g>
<g transform="translate(628 343)"><path d="M-3 192L-10-51M22 190L41-25M-31 200L-47 49" stroke="#244f3e" stroke-width="7"/><path d="M-12-11L-28-19M-9 31L-25 24M-7 76L-23 68M-5 120L-21 112M34 26L48 20M30 74L43 68M27 116L40 110" stroke="#8da97d" stroke-width="3"/><g fill="#356849"><path d="M-12 30C-70 21-92-6-86-29C-51-19-25 1-12 30Z"/><path d="M-11 31C36-13 64-15 79-10C66 17 37 32-11 31Z"/><path d="M-6 99C-53 85-76 60-76 41C-45 43-16 65-6 99Z"/><path d="M30 74C74 24 105 27 115 31C97 57 74 72 30 74Z"/><path d="M40-12C12-41 5-70 15-85C36-63 44-37 40-12Z"/><path d="M-39 109C-77 110-103 91-109 71C-74 71-53 87-39 109Z"/></g></g>
<g fill="#edc79d"><ellipse cx="120" cy="496" rx="4" ry="2" transform="rotate(-30 120 496)"/><ellipse cx="188" cy="535" rx="5" ry="2" transform="rotate(25 188 535)"/><ellipse cx="557" cy="534" rx="4" ry="2"/></g>
</g>
<g stroke="#668977" stroke-width="2" stroke-linecap="round"><path d="M352 128q7-9 14 0q7-9 14 0M389 107q5-6 10 0q5-6 10 0"/></g>
</svg>`;
  writeFileSync(`public/art/${name}.svg`, svg);
}
writeFileSync(
  "public/art/sprout.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 260" fill="none"><title>Mầm — người bạn học</title><desc>Original sprout character for Mầm Hán.</desc><ellipse cx="121" cy="242" rx="68" ry="11" fill="#193d35" opacity=".1"/><path d="M74 230l-5 14c-1 8 25 9 30 0l2-13M145 231l2 13c3 9 29 6 27-1l-7-16" fill="#315b42"/><path d="M64 155c-17 37-13 80 56 84 59 3 73-32 57-72" fill="#e4e9ce" stroke="#315b42" stroke-width="3"/><path d="M119 57c-6-31-32-45-53-40-4 27 22 50 53 40Z" fill="#76a16a"/><path d="M119 58c3-35 27-53 50-48 5 28-16 48-50 48Z" fill="#3f7b55"/><path d="M119 73V46" stroke="#315b42" stroke-width="5" stroke-linecap="round"/><path d="M42 110c0-39 35-63 80-59 47 3 79 29 77 68-1 41-29 69-79 69-49 0-78-31-78-78Z" fill="#faf8e9" stroke="#315b42" stroke-width="3"/><ellipse cx="87" cy="119" rx="5" ry="7" fill="#264a37"/><ellipse cx="151" cy="119" rx="5" ry="7" fill="#264a37"/><path d="M109 135q10 11 20 0" stroke="#315b42" stroke-width="3" stroke-linecap="round"/><ellipse cx="69" cy="135" rx="13" ry="7" fill="#efb9a0"/><ellipse cx="167" cy="135" rx="13" ry="7" fill="#efb9a0"/><path d="M76 183l44 9 44-9v43l-44 10-44-10Z" fill="#cb7958" stroke="#854f3a" stroke-width="2"/><path d="M120 192v44" stroke="#854f3a" stroke-width="2"/><path d="M85 196l24 5m-24 3 24 5m23-8 22-5m-22 13 22-5" stroke="#f6dbc4" stroke-width="2"/><path d="M64 188c-13 7-5 23 16 20M177 188c13 7 5 23-16 20" fill="#e4e9ce" stroke="#315b42" stroke-width="3" stroke-linecap="round"/></svg>`,
);
