import "server-only";

/**
 * Placeholder species list for the Species page. Server-only: swap these bodies for the real
 * backend and nothing else changes. Taxonomy is real; photo aspect ratios cycle so the
 * masonry grid has varied card heights to lay out.
 */
import type { Kind, Species } from "./types";

type Row = [slug: string, common: string, scientific: string, top: string, cls: string, order: string, family: string, genus: string];

const MAG = "Magnoliophyta";
const DICOT = "Magnoliopsida";

const PLANTS: Row[] = [
  ["narra", "Narra", "Pterocarpus indicus", MAG, DICOT, "Fabales", "Fabaceae", "Pterocarpus"],
  ["rain-tree", "Rain tree", "Samanea saman", MAG, DICOT, "Fabales", "Fabaceae", "Samanea"],
  ["langil", "Langil", "Albizia lebbeck", MAG, DICOT, "Fabales", "Fabaceae", "Albizia"],
  ["akleng-parang", "Akleng-parang", "Albizia procera", MAG, DICOT, "Fabales", "Fabaceae", "Albizia"],
  ["ipil-ipil", "Ipil-ipil", "Leucaena leucocephala", MAG, DICOT, "Fabales", "Fabaceae", "Leucaena"],
  ["fire-tree", "Fire tree", "Delonix regia", MAG, DICOT, "Fabales", "Fabaceae", "Delonix"],
  ["kasia", "Kasia", "Senna siamea", MAG, DICOT, "Fabales", "Fabaceae", "Senna"],
  ["bani", "Bani", "Pongamia pinnata", MAG, DICOT, "Fabales", "Fabaceae", "Pongamia"],
  ["alibangbang", "Alibangbang", "Bauhinia purpurea", MAG, DICOT, "Fabales", "Fabaceae", "Bauhinia"],
  ["ipil", "Ipil", "Intsia bijuga", MAG, DICOT, "Fabales", "Fabaceae", "Intsia"],
  ["golden-shower", "Golden shower", "Cassia fistula", MAG, DICOT, "Fabales", "Fabaceae", "Cassia"],
  ["white-lauan", "White lauan", "Shorea contorta", MAG, DICOT, "Malvales", "Dipterocarpaceae", "Shorea"],
  ["yakal-saplungan", "Yakal-saplungan", "Hopea plagata", MAG, DICOT, "Malvales", "Dipterocarpaceae", "Hopea"],
  ["narig", "Narig", "Vatica mangachapoi", MAG, DICOT, "Malvales", "Dipterocarpaceae", "Vatica"],
  ["tan-ag", "Tan-ag", "Kleinhovia hospita", MAG, DICOT, "Malvales", "Malvaceae", "Kleinhovia"],
  ["taluto", "Taluto", "Pterocymbium tinctorium", MAG, DICOT, "Malvales", "Malvaceae", "Pterocymbium"],
  ["kapok", "Kapok", "Ceiba pentandra", MAG, DICOT, "Malvales", "Malvaceae", "Ceiba"],
  ["banaba", "Banaba", "Lagerstroemia speciosa", MAG, DICOT, "Myrtales", "Lythraceae", "Lagerstroemia"],
  ["duhat", "Duhat", "Syzygium cumini", MAG, DICOT, "Myrtales", "Myrtaceae", "Syzygium"],
  ["makopa", "Makopa", "Syzygium samarangense", MAG, DICOT, "Myrtales", "Myrtaceae", "Syzygium"],
  ["tersana", "Tersana", "Syzygium malaccense", MAG, DICOT, "Myrtales", "Myrtaceae", "Syzygium"],
  ["bayabas", "Bayabas", "Psidium guajava", MAG, DICOT, "Myrtales", "Myrtaceae", "Psidium"],
  ["bagras", "Bagras", "Eucalyptus deglupta", MAG, DICOT, "Myrtales", "Myrtaceae", "Eucalyptus"],
  ["mahogany", "Mahogany", "Swietenia macrophylla", MAG, DICOT, "Sapindales", "Meliaceae", "Swietenia"],
  ["kalantas", "Kalantas", "Toona calantas", MAG, DICOT, "Sapindales", "Meliaceae", "Toona"],
  ["malugai", "Malugai", "Pometia pinnata", MAG, DICOT, "Sapindales", "Sapindaceae", "Pometia"],
  ["mango", "Mango", "Mangifera indica", MAG, DICOT, "Sapindales", "Anacardiaceae", "Mangifera"],
  ["molave", "Molave", "Vitex parviflora", MAG, DICOT, "Lamiales", "Lamiaceae", "Vitex"],
  ["gmelina", "Gmelina", "Gmelina arborea", MAG, DICOT, "Lamiales", "Lamiaceae", "Gmelina"],
  ["african-tulip", "African tulip", "Spathodea campanulata", MAG, DICOT, "Lamiales", "Bignoniaceae", "Spathodea"],
  ["weeping-fig", "Weeping fig", "Ficus benjamina", MAG, DICOT, "Rosales", "Moraceae", "Ficus"],
  ["hauili", "Hauili", "Ficus septica", MAG, DICOT, "Rosales", "Moraceae", "Ficus"],
  ["langka", "Langka", "Artocarpus heterophyllus", MAG, DICOT, "Rosales", "Moraceae", "Artocarpus"],
  ["lumbang", "Lumbang", "Aleurites moluccanus", MAG, DICOT, "Malpighiales", "Euphorbiaceae", "Aleurites"],
  ["bitaog", "Bitaog", "Calophyllum inophyllum", MAG, DICOT, "Malpighiales", "Calophyllaceae", "Calophyllum"],
  ["agoho", "Agoho", "Casuarina equisetifolia", MAG, DICOT, "Fagales", "Casuarinaceae", "Casuarina"],
  ["coconut", "Coconut", "Cocos nucifera", MAG, "Liliopsida", "Arecales", "Arecaceae", "Cocos"],
  ["bamboo", "Common bamboo", "Bambusa vulgaris", MAG, "Liliopsida", "Poales", "Poaceae", "Bambusa"],
  ["almaciga", "Almaciga", "Agathis philippinensis", "Pinophyta", "Pinopsida", "Pinales", "Araucariaceae", "Agathis"],
  ["sword-brake-fern", "Sword brake fern", "Pteris ensiformis", "Pteridophyta", "Polypodiopsida", "Polypodiales", "Pteridaceae", "Pteris"],
  ["ladder-brake", "Ladder brake", "Pteris vittata", "Pteridophyta", "Polypodiopsida", "Polypodiales", "Pteridaceae", "Pteris"],
];

const CH = "Chordata";
const AR = "Arthropoda";

const ANIMALS: Row[] = [
  ["philippine-bulbul", "Philippine bulbul", "Hypsipetes philippinus", CH, "Aves", "Passeriformes", "Pycnonotidae", "Hypsipetes"],
  ["yellow-vented-bulbul", "Yellow-vented bulbul", "Pycnonotus goiavier", CH, "Aves", "Passeriformes", "Pycnonotidae", "Pycnonotus"],
  ["philippine-pied-fantail", "Philippine pied fantail", "Rhipidura nigritorquis", CH, "Aves", "Passeriformes", "Rhipiduridae", "Rhipidura"],
  ["eurasian-tree-sparrow", "Eurasian tree sparrow", "Passer montanus", CH, "Aves", "Passeriformes", "Passeridae", "Passer"],
  ["pied-triller", "Pied triller", "Lalage nigra", CH, "Aves", "Passeriformes", "Campephagidae", "Lalage"],
  ["olive-backed-sunbird", "Olive-backed sunbird", "Cinnyris jugularis", CH, "Aves", "Passeriformes", "Nectariniidae", "Cinnyris"],
  ["philippine-coucal", "Philippine coucal", "Centropus viridis", CH, "Aves", "Cuculiformes", "Cuculidae", "Centropus"],
  ["collared-kingfisher", "Collared kingfisher", "Todiramphus chloris", CH, "Aves", "Coraciiformes", "Alcedinidae", "Todiramphus"],
  ["philippine-hawk-owl", "Philippine hawk-owl", "Ninox philippensis", CH, "Aves", "Strigiformes", "Strigidae", "Ninox"],
  ["zebra-dove", "Zebra dove", "Geopelia striata", CH, "Aves", "Columbiformes", "Columbidae", "Geopelia"],
  ["brahminy-kite", "Brahminy kite", "Haliastur indus", CH, "Aves", "Accipitriformes", "Accipitridae", "Haliastur"],
  ["barred-rail", "Barred rail", "Gallirallus torquatus", CH, "Aves", "Gruiformes", "Rallidae", "Gallirallus"],
  ["philippine-sailfin-lizard", "Philippine sailfin lizard", "Hydrosaurus pustulatus", CH, "Reptilia", "Squamata", "Agamidae", "Hydrosaurus"],
  ["common-sun-skink", "Common sun skink", "Eutropis multifasciata", CH, "Reptilia", "Squamata", "Scincidae", "Eutropis"],
  ["common-house-gecko", "Common house gecko", "Hemidactylus frenatus", CH, "Reptilia", "Squamata", "Gekkonidae", "Hemidactylus"],
  ["reticulated-python", "Reticulated python", "Malayopython reticulatus", CH, "Reptilia", "Squamata", "Pythonidae", "Malayopython"],
  ["common-palm-civet", "Common palm civet", "Paradoxurus hermaphroditus", CH, "Mammalia", "Carnivora", "Viverridae", "Paradoxurus"],
  ["golden-crowned-flying-fox", "Golden-crowned flying fox", "Acerodon jubatus", CH, "Mammalia", "Chiroptera", "Pteropodidae", "Acerodon"],
  ["philippine-tree-squirrel", "Philippine tree squirrel", "Sundasciurus philippinensis", CH, "Mammalia", "Rodentia", "Sciuridae", "Sundasciurus"],
  ["cane-toad", "Cane toad", "Rhinella marina", CH, "Amphibia", "Anura", "Bufonidae", "Rhinella"],
  ["common-tree-frog", "Common tree frog", "Polypedates leucomystax", CH, "Amphibia", "Anura", "Rhacophoridae", "Polypedates"],
  ["common-rose", "Common rose", "Pachliopta aristolochiae", AR, "Insecta", "Lepidoptera", "Papilionidae", "Pachliopta"],
  ["common-mormon", "Common mormon", "Papilio polytes", AR, "Insecta", "Lepidoptera", "Papilionidae", "Papilio"],
  ["blue-tiger", "Blue tiger", "Tirumala limniace", AR, "Insecta", "Lepidoptera", "Nymphalidae", "Tirumala"],
  ["common-emigrant", "Common emigrant", "Catopsilia pomona", AR, "Insecta", "Lepidoptera", "Pieridae", "Catopsilia"],
  ["wandering-glider", "Wandering glider", "Pantala flavescens", AR, "Insecta", "Odonata", "Libellulidae", "Pantala"],
  ["asian-honey-bee", "Asian honey bee", "Apis cerana", AR, "Insecta", "Hymenoptera", "Apidae", "Apis"],
];

const ASPECTS = [0.8, 1, 0.75, 1.333, 0.667];

function build(rows: Row[], kind: Kind, offset: number): Species[] {
  return rows.map(([slug, commonName, scientificName, top, cls, order, family, genus], i) => ({
    slug,
    commonName,
    scientificName,
    kind,
    taxonomy: { top, class: cls, order, family, genus },
    photoAspect: ASPECTS[(i + offset) % ASPECTS.length],
  }));
}

const SPECIES: Species[] = [...build(PLANTS, "plants", 0), ...build(ANIMALS, "animals", 2)];

const TAXON_COMMON: Record<string, string> = {
  Magnoliophyta: "Flowering plants",
  Pinophyta: "Conifers",
  Pteridophyta: "Ferns and fern allies",
  Chordata: "Animals with a backbone",
  Arthropoda: "Insects, spiders and crustaceans",
  Magnoliopsida: "Dicots",
  Liliopsida: "Monocots",
  Pinopsida: "Conifers",
  Polypodiopsida: "Ferns",
  Aves: "Birds",
  Reptilia: "Reptiles",
  Mammalia: "Mammals",
  Amphibia: "Amphibians",
  Insecta: "Insects",
  Fabales: "Legumes and allies",
  Malvales: "Mallows and allies",
  Myrtales: "Myrtle order",
  Sapindales: "Soapberries and citrus",
  Lamiales: "Mints and olives",
  Rosales: "Roses and figs",
  Malpighiales: "Willows and spurges",
  Fagales: "Oaks and beeches",
  Arecales: "Palms",
  Poales: "Grasses and sedges",
  Pinales: "Pines and allies",
  Polypodiales: "Leptosporangiate ferns",
  Passeriformes: "Perching birds",
  Cuculiformes: "Cuckoos",
  Coraciiformes: "Kingfishers and allies",
  Strigiformes: "Owls",
  Columbiformes: "Pigeons and doves",
  Accipitriformes: "Hawks, eagles and kites",
  Gruiformes: "Rails and cranes",
  Squamata: "Lizards and snakes",
  Carnivora: "Carnivores",
  Chiroptera: "Bats",
  Rodentia: "Rodents",
  Anura: "Frogs and toads",
  Lepidoptera: "Butterflies and moths",
  Odonata: "Dragonflies and damselflies",
  Hymenoptera: "Bees, wasps and ants",
  Fabaceae: "Legume family",
  Dipterocarpaceae: "Dipterocarp family",
  Malvaceae: "Mallow family",
  Myrtaceae: "Myrtle family",
  Moraceae: "Fig and mulberry family",
  Lamiaceae: "Mint family",
  Meliaceae: "Mahogany family",
  Arecaceae: "Palm family",
  Poaceae: "Grass family",
  Pteridaceae: "Brake fern family",
  Pycnonotidae: "Bulbuls",
  Papilionidae: "Swallowtail butterflies",
  Nymphalidae: "Brush-footed butterflies",
};

export async function getAllSpecies(): Promise<Species[]> {
  return SPECIES;
}

export async function getTaxonCommonNames(): Promise<Record<string, string>> {
  return TAXON_COMMON;
}
