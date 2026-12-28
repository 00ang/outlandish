// One set for each day. A set holds five true stories and the crossword that joins them.
// Story: {} marks the missing word. view: [longitude, latitude, width in km, height in km] for the strip of coast, more of it, the whole outline, and where it is.
// grid: each word as [row, column, 0 for across or 1 for down]. tools/make-grid.py finds a layout.
export default [{date:'2026-12-27',
 grid:{NORWAY:[0,7,1],PENGUIN:[4,2,1],ITALY:[4,5,0],CHEESE:[5,0,0],MEXICO:[1,0,1],PASTRY:[8,4,0],VIETNAM:[3,5,1],RATS:[0,3,1],IRELAND:[0,2,0],BANKS:[10,0,0]},
 rounds:[
{word:'PENGUIN',country:'Norway',
 story:'The king’s guard here has a major general who lives at a zoo in Scotland. He is a {}.',
 more:'The guard adopted its first in 1972. Sir Nils Olav, the third to hold the post, was made a major general in 2023.',
 source:['Guinness World Records','https://www.guinnessworldrecords.com/news/2023/10/worlds-highest-ranking-penguin-sir-nils-olav-promoted-to-major-general-759192'],
 view:[[14.2,68.2,230,146],[14,66.6,820,520],[16,65,1500,1900],[13,62.5,3800,2600]],labels:[['Sweden',15.5,61],['Finland',26.5,63.5],['Britain',-2,54.5],['Iceland',-18.7,65]]},
{word:'CHEESE',country:'Italy',
 story:'Since 1953, a bank here has accepted {} as security for loans. It ages in the bank’s own vaults.',
 more:'Parmigiano-Reggiano can take three years to mature, and its makers need money sooner. The bank, Credem, looks after the wheels until the loan ends.',
 source:['Harvard Business School','https://www.library.hbs.edu/working-knowledge/a-bank-that-takes-parmesan-as-collateral-the-cheese-stands-a-loan'],
 view:[[11.2,42.5,130,82],[12,42,520,330],[12.5,41.5,1100,1300],[13,43,3000,2100]],labels:[['France',2.6,46.6],['Spain',-3.6,40],['Greece',22,39.4],['Tunisia',9.4,34.6]]},
{word:'PASTRY',country:'Mexico',
 story:'In 1838, French warships blockaded this country’s ports. One of France’s demands was 60,000 pesos for a looted {} shop.',
 more:'The shop had been valued at less than 1,000. The fight took its name from the shop, and it ended when the government agreed to pay France 600,000 pesos.',
 source:['History','https://www.history.com/articles/pastry-war-france-mexico'],
 view:[[-114.5,27.9,270,170],[-111.5,27.2,1300,820],[-102,24,3200,2200],[-98,22,6200,4300]],labels:[['United States',-98,37],['Guatemala',-90.3,13],['Cuba',-78.6,24]]},
{word:'RATS',country:'Vietnam',
 story:'In 1902, colonial officials here paid one cent for every tail handed in. Soon people were breeding {}.',
 more:'Tails were meant to prove a kill. Then healthy animals were seen running around without one. Historian Michael Vann found the story in France, in a file about the “destruction of animals.”',
 source:['Atlas Obscura','https://www.atlasobscura.com/articles/hanoi-rat-massacre-1902'],
 view:[[106.9,20.5,200,126],[107,18.6,760,480],[106,16,900,1700],[108,15.5,4300,3000]],labels:[['China',110,26],['Thailand',101,15.5],['Philippines',121.6,16.5]]},
{word:'BANKS',country:'Ireland',
 story:'In 1970, the {} here went on strike and stayed shut for six months. People cashed their paychecks at the pub.',
 more:'Pubs already did it for dockworkers. When the checkbooks ran out, people made their own, some of them on cigarette packs and toilet paper.',
 source:['Culture Trip','https://theculturetrip.com/europe/ireland/articles/how-pubs-in-ireland-literally-saved-the-countrys-economy'],
 view:[[-10,51.85,135,86],[-9.2,52.4,340,215],[-8,53.4,330,480],[-6,53.5,2300,1600]],labels:[['Britain',-1.6,52.6],['France',1.5,48]]}
]}];
