import { IdCaneca } from './guiaResiduos';

// Base local de residuos comunes en Bogotá (funciona sin conexión).
// Cada residuo tiene: caneca según el código de colores de Bogotá (blanca, verde, negra),
// "especial" (peligroso o con programa posconsumo) o "voluminoso" (recolección especial),
// sinónimos en español e inglés para la búsqueda, cómo prepararlo, por qué no va a la
// basura común (si aplica), dónde llevarlo y, cuando no hay certeza, una nota que lo dice.
//
// Reglas:
// - Ningún residuo peligroso, posconsumo o voluminoso se manda a las ECA (solo reciben
//   aprovechables de la bolsa blanca).
// - No se inventan direcciones ni teléfonos. Los programas posconsumo se nombran como
//   ejemplo; sus puntos cambian, por eso se pide confirmarlos.

export interface ResiduoGuia {
  id: string;
  nombre: string;
  caneca: IdCaneca;
  // Otras formas de llamarlo (español e inglés). Los plurales y tildes se manejan en la búsqueda.
  sinonimos: string[];
  preparacion: string[];
  porQueNo?: string;
  dondeLlevar: string;
  // Aclaración cuando el dato no es seguro o depende del caso.
  nota?: string;
  // Parte del nombre del residuo equivalente en el catálogo del servidor, si existe.
  servidor?: string;
}

// ------------------------------------------------------------------ Textos comunes

export const DONDE = {
  blanca:
    'En la bolsa blanca: entrégalo limpio y seco al reciclador de oficio de tu barrio o llévalo a una ECA (ver Puntos de reciclaje).',
  verde: 'En la bolsa verde, en el horario de recolección de tu barrio. Si puedes, haz compost en casa.',
  negra: 'En la bolsa negra, bien cerrada, en el horario de recolección de tu barrio.',
  pilas:
    'En los contenedores de pilas posconsumo de almacenes de cadena, centros comerciales y algunas droguerías (por ejemplo, del programa Pilas con el Ambiente) o en jornadas de recolección de la Secretaría Distrital de Ambiente. Confirma el punto antes de ir.',
  raee:
    'En puntos posconsumo de aparatos eléctricos y electrónicos (RAEE): almacenes de cadena, programas de los fabricantes (por ejemplo, Ecocómputo para computadores e impresoras) o jornadas de recolección de la Secretaría Distrital de Ambiente. Confirma el punto antes de ir.',
  celulares:
    'En tiendas de operadores de telefonía o puntos posconsumo de aparatos electrónicos (RAEE). Pregunta antes: no todas las tiendas los reciben.',
  bombillos:
    'En puntos posconsumo de bombillos (por ejemplo, del programa Lumina) en almacenes de cadena y ferreterías grandes, o en jornadas de recolección. Confirma el punto antes de ir.',
  medicamentos:
    'En los contenedores de medicamentos vencidos de droguerías y almacenes de cadena (por ejemplo, del programa Punto Azul). Confirma el punto antes de ir.',
  aceite:
    'Entrégalo a un gestor de aceite usado autorizado o en jornadas de recolección. No tenemos puntos fijos confirmados: consulta en la Secretaría Distrital de Ambiente.',
  peligrososHogar:
    'En jornadas de recolección de residuos peligrosos de la Secretaría Distrital de Ambiente o en el programa posconsumo del fabricante. No tenemos un punto fijo confirmado para todos los productos: consulta antes.',
  llantas:
    'En el sitio donde compras la llanta nueva (debe recibir la usada) o en un punto del programa posconsumo de llantas (por ejemplo, Rueda Verde). Confirma el punto antes de ir.',
  voluminosos:
    'Pide la recolección de objetos voluminosos a la empresa de aseo de tu zona por la línea de atención del servicio de aseo (la UAESP indica la línea 110; confírmala en uaesp.gov.co). Puede tener costo. Si está en buen estado, dónalo.',
  escombros:
    'Pide la recolección de escombros a la empresa de aseo de tu zona por la línea de atención del servicio de aseo (la UAESP indica la línea 110; confírmala en uaesp.gov.co). Puede tener costo. En obras grandes, el constructor debe llevarlos a un sitio autorizado.',
  sanitario:
    'Guárdalo en un recipiente rígido y cerrado (tipo guardián o botella plástica gruesa con tapa). Pregunta en tu EPS, centro de salud o droguería dónde lo reciben; no tenemos un punto fijo confirmado.',
  cartuchos:
    'En los programas de devolución de los fabricantes (varias marcas los reciben en sus tiendas o distribuidores) o en puntos posconsumo de RAEE. También puedes recargarlos.',
  donar: 'Si todavía sirve, dónalo o véndelo. Si ya no sirve, va en la bolsa negra.',
};

const POR_QUE = {
  pilas:
    'Tienen metales y sustancias que contaminan el suelo y el agua cuando se rompen en el relleno sanitario.',
  litio:
    'Las baterías de litio pueden incendiarse o explotar si se golpean o aplastan en el camión de basura o en el relleno sanitario.',
  raee:
    'Tienen metales pesados, baterías y piezas recuperables; en el relleno sanitario contaminan y se pierden materiales valiosos.',
  mercurio: 'Contiene mercurio, que es tóxico: si se rompe en la basura contamina el aire, el suelo y el agua.',
  medicamentos:
    'Contaminan el agua y el suelo, y en la basura alguien los puede recoger para reutilizarlos o revenderlos.',
  aceite: 'Un litro de aceite contamina muchísima agua y tapa tuberías y alcantarillas.',
  quimicos: 'Son tóxicos o inflamables: contaminan el agua y el suelo y pueden causar incendios o intoxicaciones.',
  aerosol: 'Los envases a presión pueden explotar si se aplastan o se calientan, y los restos del producto pueden ser tóxicos.',
  sanitario: 'Las agujas y lancetas pueden herir e infectar a recicladores y operarios de aseo.',
  llantas: 'Ocupan mucho espacio en el relleno, acumulan agua donde se crían mosquitos y al quemarse sueltan humo tóxico.',
  voluminoso: 'No caben en el camión de recolección y, abandonados en la calle, crean puntos críticos de basura.',
  escombros: 'No se recogen con la basura de la casa: dejarlos en la calle o en zonas verdes es una infracción y crea puntos críticos.',
  cartuchos: 'Tienen restos de tinta o tóner y piezas electrónicas que contaminan; muchos se pueden recargar o reciclar.',
};

// Preparación común de los aparatos eléctricos y electrónicos.
const PREPARAR_RAEE = [
  'Si todavía funciona, considera repararlo, donarlo o venderlo.',
  'Borra tus datos personales si guarda información.',
  'Si tiene pilas o batería que se puedan sacar, retíralas y entrégalas aparte.',
  'No lo desarmes ni lo rompas.',
];

// ------------------------------------------------------------------ Base

type DatosResiduo = Omit<ResiduoGuia, 'id'>;
const r = (id: string, datos: DatosResiduo): ResiduoGuia => ({ id, ...datos });

const aprovechable = (
  id: string,
  nombre: string,
  sinonimos: string[],
  preparacion: string[],
  extra: Partial<DatosResiduo> = {},
): ResiduoGuia => r(id, { nombre, caneca: 'blanca', sinonimos, preparacion, dondeLlevar: DONDE.blanca, ...extra });

const organico = (
  id: string,
  nombre: string,
  sinonimos: string[],
  preparacion: string[],
  extra: Partial<DatosResiduo> = {},
): ResiduoGuia => r(id, { nombre, caneca: 'verde', sinonimos, preparacion, dondeLlevar: DONDE.verde, ...extra });

const noAprovechable = (
  id: string,
  nombre: string,
  sinonimos: string[],
  preparacion: string[],
  extra: Partial<DatosResiduo> = {},
): ResiduoGuia => r(id, { nombre, caneca: 'negra', sinonimos, preparacion, dondeLlevar: DONDE.negra, ...extra });

const aparato = (id: string, nombre: string, sinonimos: string[], extra: Partial<DatosResiduo> = {}): ResiduoGuia =>
  r(id, {
    nombre,
    caneca: 'especial',
    sinonimos,
    preparacion: PREPARAR_RAEE,
    porQueNo: POR_QUE.raee,
    dondeLlevar: DONDE.raee,
    servidor: 'aparatos electricos',
    ...extra,
  });

export const BASE_RESIDUOS: ResiduoGuia[] = [
  // ============================================================ Bolsa blanca: plástico
  aprovechable('botella_plastica', 'Botella plástica', ['botella', 'botella pet', 'pet', 'botella de agua', 'botella de gaseosa', 'gaseosa', 'envase plástico de bebida', 'plastic bottle', 'water bottle', 'soda bottle', 'bottle'], [
    'Vacíala por completo y enjuágala.',
    'Aplástala y vuelve a ponerle la tapa para que no se pierda.',
  ], { servidor: 'botellas plasticas' }),
  aprovechable('tapa_plastica', 'Tapa plástica', ['tapa', 'tapas de botella', 'tapita', 'bottle cap', 'plastic lid', 'lid'], [
    'Déjala puesta en la botella o júntala con otras tapas en una bolsa.',
  ]),
  aprovechable('bolsa_plastica', 'Bolsa plástica', ['bolsa', 'bolsa de supermercado', 'chuspa', 'plastic bag', 'shopping bag', 'bag'], [
    'Debe estar limpia y seca.',
    'Mejor aún: reutilízala para la basura o para hacer mercado.',
  ], { nota: 'Si tiene restos de comida o grasa, va en la bolsa negra.' }),
  aprovechable('bolsa_leche', 'Bolsa de leche', ['bolsa de leche', 'empaque de leche en bolsa', 'milk bag'], [
    'Córtala, enjuágala con agua y déjala secar.',
  ]),
  aprovechable('envase_yogur', 'Envase de yogur o kumis', ['vaso de yogur', 'kumis', 'avena en vaso', 'yogurt cup', 'yoghurt'], [
    'Vacíalo, enjuágalo y déjalo secar.',
    'Separa la tapa de aluminio si la tiene (también va en la bolsa blanca).',
  ]),
  aprovechable('envase_champu', 'Envase de champú, crema o jabón', ['frasco de champu', 'shampoo', 'tarro de crema', 'jabon liquido', 'acondicionador', 'shampoo bottle', 'lotion bottle'], [
    'Úsalo hasta el final y enjuágalo.',
    'Si tiene dispensador (bomba), quítalo: va en la bolsa negra.',
  ]),
  aprovechable('envase_detergente', 'Envase de detergente o suavizante', ['tarro de detergente', 'suavizante', 'jabon de ropa', 'detergent bottle'], [
    'Vacíalo y enjuágalo bien.',
  ]),
  aprovechable('envase_limpieza', 'Envase vacío de cloro o limpiador', ['envase de cloro', 'tarro de cloro', 'blanqueador', 'limpiador de pisos', 'bleach bottle', 'cleaner bottle'], [
    'Debe quedar vacío y enjuagado con agua (sin mezclar productos).',
    'Si todavía tiene producto, no lo botes: úsalo o llévalo a una jornada de residuos peligrosos.',
  ]),
  aprovechable('garrafa', 'Garrafa o bidón plástico', ['bidon', 'galon', 'garrafon', 'jug', 'plastic jug', 'canister'], [
    'Vacíala y enjuágala.',
  ], { nota: 'Si contuvo aceite de motor, químicos o pintura, no va en la bolsa blanca: llévala a una jornada de residuos peligrosos.' }),
  aprovechable('botellon_agua', 'Botellón de agua', ['botellon', 'botellon de 20 litros', 'water jug'], [
    'Devuélvelo al proveedor de agua: casi siempre lo reutiliza.',
  ]),
  aprovechable('vaso_plastico', 'Vaso plástico desechable', ['vaso desechable', 'vasos plasticos', 'plastic cup', 'disposable cup'], [
    'Enjuágalo y apílalo con otros vasos.',
  ], { nota: 'No todos los recicladores reciben vasos desechables; si están sucios, van en la bolsa negra.' }),
  aprovechable('cubiertos_plasticos', 'Cubiertos o platos plásticos desechables', ['cubiertos desechables', 'tenedor plastico', 'cuchara plastica', 'plato desechable', 'plastic cutlery', 'plastic fork', 'plastic plate'], [
    'Límpialos de restos de comida.',
  ], { nota: 'Muchos recicladores no los reciben. Si están sucios o no los reciben, van en la bolsa negra. Mejor evítalos.' }),
  aprovechable('bandeja_plastica', 'Bandeja o caja plástica de comida', ['bandeja plastica', 'coca plastica', 'empaque de fresas', 'clamshell', 'plastic tray', 'food container'], [
    'Lávala y sécala.',
  ]),
  aprovechable('icopor_limpio', 'Icopor limpio', ['icopor', 'poliestireno expandido', 'espuma de embalaje', 'styrofoam', 'polystyrene', 'foam'], [
    'Solo si está limpio y seco (por ejemplo, el de embalaje de electrodomésticos).',
    'Pártelo en pedazos grandes y mételo en una bolsa.',
  ], { nota: 'Pocos recicladores reciben icopor. Si tiene comida, va en la bolsa negra.' }),
  aprovechable('juguete_plastico', 'Juguete de plástico (sin pilas)', ['juguete', 'juguetes', 'muñeco de plastico', 'lego', 'toy', 'plastic toy'], [
    'Si está en buen estado, dónalo.',
    'Si tiene pilas, cables o luces, es un aparato electrónico (RAEE).',
  ], { nota: 'Si mezcla muchos materiales (tela, metal y plástico), va en la bolsa negra.' }),
  aprovechable('gancho_plastico', 'Gancho de ropa', ['gancho', 'colgador', 'percha', 'gancho de alambre', 'hanger', 'clothes hanger'], [
    'Si están en buen estado, regálalos o devuélvelos a una lavandería.',
  ]),
  aprovechable('balde_plastico', 'Balde o recipiente plástico', ['balde', 'tarro plastico', 'cubeta', 'recipiente de plastico', 'tupper', 'bucket', 'plastic container'], [
    'Lávalo. Si está roto pero limpio, va en la bolsa blanca.',
  ]),
  aprovechable('estuche_cd', 'Estuche plástico de CD', ['caja de cd', 'cd case'], ['Separa el disco: va en la bolsa negra.']),

  // ============================================================ Bolsa blanca: papel y cartón
  aprovechable('papel', 'Papel (hojas, fotocopias)', ['papel', 'hoja', 'hojas', 'papel bond', 'fotocopia', 'papel de impresora', 'papel de oficina', 'paper', 'printer paper', 'sheet of paper'], [
    'Debe estar limpio y seco; si tiene grasa o comida va en la bolsa negra.',
    'No lo arrugues: dóblalo o apílalo.',
  ], { servidor: 'papel' }),
  aprovechable('periodico', 'Periódico', ['diario', 'prensa', 'periodicos', 'newspaper', 'news'], [
    'Seco y doblado. Amárralo con otros periódicos.',
  ]),
  aprovechable('revista', 'Revista o folleto', ['revistas', 'catalogo', 'folleto', 'volante', 'publicidad impresa', 'magazine', 'flyer', 'brochure'], [
    'Seca y sin plásticos de empaque.',
  ]),
  aprovechable('cuaderno', 'Cuaderno', ['libreta', 'agenda', 'cuadernos', 'notebook'], [
    'Quita el espiral de metal o plástico si puedes (el metal también va en la bolsa blanca).',
  ]),
  aprovechable('libro', 'Libro', ['libros', 'texto escolar', 'book'], [
    'Si está en buen estado, dónalo a una biblioteca o vende el libro usado.',
  ]),
  aprovechable('sobre_papel', 'Sobre o bolsa de papel', ['sobre', 'sobres', 'bolsa de papel', 'bolsa kraft', 'envelope', 'paper bag'], [
    'Seco. Las ventanillas plásticas pequeñas pueden quedarse.',
  ]),
  aprovechable('carton', 'Caja de cartón', ['carton', 'caja', 'cajas', 'carton corrugado', 'caja de mudanza', 'caja de domicilio', 'cardboard', 'cardboard box', 'box'], [
    'Desármala y aplánala.',
    'Quita la cinta y el icopor de relleno si puedes.',
  ], { servidor: 'carton' }),
  aprovechable('caja_cereal', 'Caja de cereal, galletas o medicamentos', ['caja de cereal', 'caja de galletas', 'cartulina', 'caja de remedios', 'cereal box', 'paperboard'], [
    'Desármala y aplánala. Saca la bolsa interna: si es metalizada va en la bolsa negra.',
  ]),
  aprovechable('tubo_carton', 'Tubo de cartón del papel higiénico', ['rollo de papel higienico vacio', 'tubo de carton', 'cilindro de carton', 'toilet paper roll', 'cardboard tube'], [
    'Aplástalo. El papel higiénico usado va en la bolsa negra.',
  ]),
  aprovechable('carton_huevos', 'Cubeta de huevos de cartón', ['cubeta de huevos', 'carton de huevos', 'egg carton', 'egg tray'], [
    'Si está limpia, va en la bolsa blanca. También sirve para compost o semilleros.',
  ], { nota: 'Si tiene restos de huevo, va en la bolsa negra.' }),
  aprovechable('carpeta', 'Carpeta o folder de cartón', ['folder', 'carpeta', 'archivador de carton', 'file folder'], [
    'Quita los ganchos metálicos (van aparte, también en la bolsa blanca).',
  ]),
  aprovechable('papel_regalo', 'Papel de regalo', ['papel regalo', 'envoltura de regalo', 'wrapping paper', 'gift wrap'], [
    'Quita la cinta y los moños.',
  ], { nota: 'Si es metalizado o plastificado (brilla y no se rasga), va en la bolsa negra.' }),

  // ============================================================ Bolsa blanca: vidrio, metal y multicapa
  aprovechable('botella_vidrio', 'Botella de vidrio', ['botella de cerveza', 'botella de vino', 'envase de vidrio', 'glass bottle', 'beer bottle', 'wine bottle'], [
    'Vacíala y enjuágala, sin la tapa.',
    'No la rompas: entera es más fácil de aprovechar y no corta a nadie.',
  ], { servidor: 'vidrio' }),
  aprovechable('frasco_vidrio', 'Frasco de vidrio', ['frasco', 'frascos', 'tarro de vidrio', 'frasco de mermelada', 'compota', 'glass jar', 'jar'], [
    'Vacíalo, lávalo y quítale la tapa (la tapa metálica va también en la bolsa blanca).',
  ]),
  aprovechable('vidrio_roto', 'Vidrio roto de envases', ['vidrio roto', 'botella rota', 'frasco roto', 'pedazos de vidrio', 'broken glass'], [
    'Envuélvelo en papel grueso o métalo en una caja o botella plástica cortada.',
    'Cierra bien y marca el paquete "VIDRIO ROTO" para que nadie se corte.',
  ], { nota: 'Solo vidrio de botellas y frascos. Espejos, ventanas, vasos y vajilla rotos van en la bolsa negra, también envueltos y marcados.' }),
  aprovechable('lata_aluminio', 'Lata de aluminio', ['lata', 'latas', 'lata de gaseosa', 'lata de cerveza', 'aluminum can', 'soda can', 'can'], [
    'Vacíala, enjuágala y aplástala.',
  ], { servidor: 'latas de aluminio' }),
  aprovechable('lata_conserva', 'Lata de conservas', ['lata de atun', 'enlatado', 'lata de sardinas', 'lata de leche en polvo', 'tin can', 'food can'], [
    'Vacíala, lávala y aplástala si puedes. Cuidado con el borde de la tapa.',
  ]),
  aprovechable('papel_aluminio', 'Papel aluminio limpio', ['papel aluminio', 'aluminio', 'bandeja de aluminio', 'aluminum foil', 'tin foil'], [
    'Debe estar limpio. Hazlo una bola para que no se pierda.',
  ], { nota: 'Si tiene grasa o comida pegada, va en la bolsa negra.' }),
  aprovechable('chatarra', 'Chatarra y metales pequeños', ['metal', 'metales', 'chatarra', 'tornillos', 'clavos', 'alambre', 'llaves viejas', 'scrap metal', 'nails', 'screws'], [
    'Júntalos en una caja o bolsa resistente para que no rompan la bolsa.',
  ]),
  aprovechable('olla', 'Olla o sartén de metal', ['olla', 'ollas', 'sarten', 'paila', 'cacerola', 'pot', 'skillet'], [
    'Quita los mangos de plástico si se puede.',
    'Si todavía sirve, dónala.',
  ]),
  aprovechable('tetra_pak', 'Caja de Tetra Pak (leche o jugo)', ['tetra pak', 'tetrapak', 'caja de leche', 'caja de jugo', 'envase multicapa', 'milk carton', 'juice box', 'tetra'], [
    'Vacíala, enjuágala y aplástala.',
  ], { servidor: 'tetra pak' }),
  aprovechable('tapa_metalica', 'Tapa metálica de frasco o botella', ['tapa metalica', 'tapa de frasco', 'tapa corona', 'chapa', 'bottle top', 'metal lid'], [
    'Júntalas en una lata o frasco para que no se pierdan.',
  ]),

  // ============================================================ Bolsa verde: orgánicos
  organico('restos_comida', 'Restos de comida', ['comida', 'sobras', 'sobrado', 'restos de almuerzo', 'arroz', 'pasta', 'food', 'leftovers', 'food waste', 'meal'], [
    'Separa la comida de su empaque: el empaque limpio va en la bolsa blanca y el sucio en la negra.',
    'Escurre los líquidos.',
  ], { servidor: 'restos de comida' }),
  organico('cascaras_fruta', 'Cáscaras de fruta', ['cascara', 'cascaras', 'cascara de banano', 'cascara de naranja', 'concha de fruta', 'fruta', 'fruta podrida', 'fruit', 'fruit peel', 'banana peel', 'orange peel'], [
    'Sirven para compost.',
    'Quita las etiquetas adhesivas de la fruta.',
  ]),
  organico('cascaras_verdura', 'Cáscaras y restos de verdura', ['cascara de papa', 'verdura', 'verduras', 'hojas de lechuga', 'tallos', 'vegetable', 'vegetable scraps', 'potato peel'], [
    'Sirven para compost.',
  ]),
  organico('cuncho_cafe', 'Cunchos de café', ['cuncho', 'cafe', 'borra de cafe', 'cafe molido usado', 'filtro de cafe', 'coffee grounds', 'coffee'], [
    'Escúrrelos. El filtro de papel puede ir con ellos.',
    'Son excelentes para el compost.',
  ]),
  organico('bolsa_te', 'Bolsitas de té o aromática', ['bolsita de te', 'aromatica', 'te', 'infusion', 'tea bag'], [
    'Quita la grapa y la etiqueta si puedes.',
  ], { nota: 'Algunas bolsitas tienen plástico; si lo sabes, ábrela y bota solo las hojas en la bolsa verde.' }),
  organico('cascara_huevo', 'Cáscaras de huevo', ['cascara de huevo', 'huevo', 'huevos', 'eggshell', 'egg shell'], [
    'Tritúralas: se descomponen más rápido en el compost.',
  ]),
  organico('pan', 'Pan, arepas o galletas viejas', ['pan', 'pan duro', 'arepa', 'tortilla', 'galletas', 'bread', 'cookie'], [
    'Sin empaque.',
  ]),
  organico('huesos', 'Huesos y espinas', ['hueso', 'huesos de pollo', 'espina de pescado', 'bone', 'fish bone'], [
    'Escúrrelos y envuélvelos en papel para evitar olores.',
  ], { nota: 'Van en la bolsa verde con los restos de comida, pero no se recomiendan en el compost casero.' }),
  organico('carne', 'Restos de carne, pollo o pescado', ['carne', 'pollo', 'pescado', 'grasa de carne', 'meat', 'chicken', 'fish'], [
    'Envuélvelos en papel y saca la bolsa pronto para evitar olores.',
  ], { nota: 'No se recomiendan en el compost casero porque atraen plagas.' }),
  organico('lacteos', 'Lácteos o comida vencida', ['queso vencido', 'yogur vencido', 'comida vencida', 'comida dañada', 'expired food', 'spoiled food'], [
    'Saca la comida del empaque: el envase limpio va en la bolsa blanca.',
    'Los líquidos, por el desagüe en poca cantidad.',
  ]),
  organico('semillas', 'Semillas, pepas y cáscaras de nueces', ['pepa', 'pepas', 'semilla', 'cascara de mani', 'cascara de nuez', 'seeds', 'nut shells', 'pits'], [
    'Van con los orgánicos.',
  ]),
  organico('hojas_pasto', 'Hojas secas y pasto', ['hojas secas', 'hojarasca', 'pasto', 'cesped', 'grama', 'jardin', 'residuos de jardin', 'leaves', 'grass', 'lawn clippings', 'plant'], [
    'Sin tierra, piedras ni bolsas.',
    'Si tienes jardín, déjalos como abono.',
  ], { servidor: 'residuos de jardin' }),
  organico('flores', 'Flores y plantas marchitas', ['flores', 'ramo de flores', 'planta muerta', 'matas', 'petalos', 'flower', 'flowers', 'dead plant', 'petal'], [
    'Quita el papel, el plástico y las cintas del ramo.',
    'La matera va aparte (plástico en la bolsa blanca; barro o cerámica en la negra).',
  ]),
  organico('ramas', 'Ramas pequeñas de poda', ['ramas', 'rama', 'poda', 'chamizos', 'twig', 'branch', 'branches'], [
    'Córtalas en pedazos pequeños que quepan en la bolsa.',
  ], { nota: 'Troncos y podas grandes no caben en la bolsa: son voluminosos (pide recolección especial).' }),
  organico('palillos_madera', 'Palillos y paletas de madera', ['palillo', 'palo de pincho', 'paleta de helado', 'mondadientes', 'toothpick', 'wooden stick', 'chopsticks'], [
    'Sin restos de plástico.',
  ]),
  organico('aserrin', 'Aserrín y viruta de madera natural', ['aserrin', 'viruta', 'sawdust', 'wood shavings'], [
    'Solo de madera sin pintura ni químicos.',
  ], { nota: 'Si viene de madera pintada, lacada o inmunizada, va en la bolsa negra.' }),
  organico('comida_mascota', 'Comida de mascota sobrante', ['concentrado', 'comida de perro', 'comida de gato', 'pet food'], [
    'Sin el empaque: la bolsa metalizada va en la negra.',
  ]),

  // ============================================================ Bolsa negra: no aprovechables
  noAprovechable('papel_higienico', 'Papel higiénico usado', ['papel higienico', 'papel de bano', 'toilet paper'], [
    'Va en la bolsa negra del baño, bien cerrada.',
  ], { servidor: 'papel higienico y servilletas' }),
  noAprovechable('servilleta', 'Servilletas y toallas de cocina usadas', ['servilleta', 'servilletas', 'toalla de cocina', 'toalla de papel', 'napkin', 'paper towel'], [
    'Aunque son de papel, sucias no se pueden reciclar.',
  ], { servidor: 'papel higienico y servilletas' }),
  noAprovechable('panuelo', 'Pañuelos desechables', ['panuelo', 'kleenex', 'tissue', 'facial tissue'], [
    'Ciérralos en una bolsa, sobre todo si estás enfermo.',
  ]),
  noAprovechable('panal', 'Pañales', ['panal', 'panales', 'panal desechable', 'panal de adulto', 'diaper', 'nappy'], [
    'Bota las heces en el inodoro si puedes, enrolla el pañal y ciérralo con sus cintas.',
  ]),
  noAprovechable('toalla_higienica', 'Toallas higiénicas y tampones', ['toalla higienica', 'tampon', 'protector diario', 'sanitary pad', 'pad'], [
    'Envuélvelos en papel o en su empaque. Nunca al inodoro.',
  ]),
  noAprovechable('panitos_humedos', 'Pañitos húmedos', ['panitos', 'toallitas humedas', 'wet wipes', 'baby wipes'], [
    'Nunca al inodoro: tapan las tuberías y el alcantarillado.',
  ]),
  noAprovechable('mascarilla', 'Tapabocas o mascarillas', ['tapabocas', 'mascarilla', 'cubrebocas', 'barbijo', 'face mask', 'mask'], [
    'Corta las tiras para que no se enreden animales.',
    'Ciérralos en una bolsa aparte dentro de la bolsa negra.',
  ]),
  noAprovechable('guantes', 'Guantes desechables', ['guantes de latex', 'guantes de nitrilo', 'disposable gloves', 'latex gloves', 'gloves'], [
    'Quítatelos al revés y ciérralos en una bolsa.',
  ]),
  noAprovechable('material_curacion', 'Curitas, gasas y algodones usados', ['curita', 'gasa', 'algodon', 'copitos', 'aplicador', 'venda', 'band aid', 'cotton swab', 'gauze', 'cotton'], [
    'Ciérralos en una bolsa aparte dentro de la bolsa negra.',
  ], { nota: 'Agujas, jeringas y lancetas NO van aquí: son material cortopunzante (residuo especial).' }),
  noAprovechable('colilla', 'Colillas de cigarrillo', ['colilla', 'colillas', 'cigarrillo', 'cenizas', 'cigarette butt', 'cigarette'], [
    'Apágalas por completo antes de botarlas.',
    'Nunca al piso ni al sifón: contaminan el agua.',
  ]),
  noAprovechable('chicle', 'Chicle', ['goma de mascar', 'chiclet', 'chewing gum', 'gum'], ['Envuélvelo en papel.']),
  noAprovechable('barrido', 'Polvo y barrido', ['polvo', 'basura del barrido', 'mugre', 'pelusa', 'dust', 'sweepings', 'lint'], [
    'En una bolsa cerrada para que no se riegue.',
  ]),
  noAprovechable('pelo', 'Pelo, uñas y cabello', ['cabello', 'pelo', 'unas', 'hair'], ['Va con la basura no aprovechable.']),
  noAprovechable('empaque_sucio', 'Empaques sucios o con grasa', ['empaque sucio', 'empaques contaminados', 'empaque con comida', 'icopor sucio', 'dirty packaging', 'greasy packaging'], [
    'Si puedes limpiarlo con poca agua, hazlo y va en la bolsa blanca.',
    'Si no, va en la bolsa negra.',
  ], { servidor: 'empaques contaminados' }),
  noAprovechable('icopor_comida', 'Icopor o bandeja con restos de comida', ['bandeja de icopor', 'coca de icopor', 'plato de icopor', 'styrofoam tray', 'foam container'], [
    'Bota los restos de comida en la bolsa verde y el icopor sucio en la negra.',
  ]),
  noAprovechable('caja_pizza', 'Caja de pizza con grasa', ['caja de pizza', 'pizza box'], [
    'Corta la parte limpia: esa va en la bolsa blanca.',
    'La parte con grasa o queso va en la bolsa negra.',
  ]),
  noAprovechable('paquete_metalizado', 'Paquetes metalizados (papas, galletas, dulces)', ['paquete de papas', 'empaque de papitas', 'envoltura de galletas', 'envoltura de dulce', 'empaque de cafe', 'chips bag', 'candy wrapper', 'snack wrapper', 'wrapper'], [
    'Son mezclas de plástico y aluminio que en Bogotá no se aprovechan.',
  ], { nota: 'Algunas marcas tienen programas propios de recolección de estos empaques; revisa el empaque.' }),
  noAprovechable('vaso_carton', 'Vaso de cartón para café o bebidas', ['vaso de carton', 'vaso de cafe para llevar', 'paper cup', 'coffee cup'], [
    'Tienen una capa plástica por dentro y casi siempre están sucios.',
    'La tapa plástica limpia puede ir en la bolsa blanca.',
  ]),
  noAprovechable('pitillo', 'Pitillos o pajillas', ['pitillo', 'pitillos', 'pajilla', 'popote', 'straw', 'drinking straw'], [
    'Son muy pequeños para aprovecharse. Mejor no los pidas.',
  ]),
  noAprovechable('papel_encerado', 'Papel encerado, parafinado o de horno', ['papel parafinado', 'papel mantequilla', 'papel para hornear', 'wax paper', 'baking paper', 'parchment paper'], [
    'Tiene ceras o siliconas que impiden reciclarlo.',
  ]),
  noAprovechable('recibo', 'Recibo o tiquete de papel térmico', ['recibo', 'tiquete', 'factura de caja', 'voucher', 'receipt'], [
    'El papel térmico (brillante, se oscurece con el calor) no se recicla.',
  ], { nota: 'Si es un papel normal (no térmico), va con el papel en la bolsa blanca.' }),
  noAprovechable('fotografia', 'Fotografías', ['foto impresa', 'fotos', 'photo', 'photograph'], [
    'Tienen químicos y recubrimientos que impiden reciclarlas.',
  ]),
  noAprovechable('stickers', 'Stickers, etiquetas y cinta adhesiva', ['sticker', 'calcomania', 'etiqueta adhesiva', 'cinta pegante', 'cinta adhesiva', 'tape', 'adhesive tape', 'label'], [
    'Van en la bolsa negra.',
  ]),
  noAprovechable('espejo', 'Espejo o vidrio plano roto', ['espejo', 'vidrio de ventana', 'vidrio plano', 'mirror', 'window glass'], [
    'Envuélvelo en papel grueso o cartón, ciérralo y marca "VIDRIO ROTO".',
  ], { nota: 'Si es un vidrio grande (ventana, puerta), pide recolección especial de escombros.' }),
  noAprovechable('vajilla', 'Vajilla, platos y pocillos de cerámica', ['plato roto', 'pocillo', 'taza de ceramica', 'loza', 'porcelana', 'ceramica', 'vaso de vidrio de mesa', 'ceramic plate', 'mug', 'porcelain', 'drinking glass'], [
    'Si están enteros, dónalos.',
    'Rotos: envuélvelos en papel o cartón y marca el paquete.',
  ]),
  noAprovechable('bombillo_incandescente', 'Bombillo tradicional (incandescente)', ['bombillo incandescente', 'bombillo de filamento', 'incandescent bulb'], [
    'Envuélvelo para que no se rompa.',
  ], { nota: 'Solo los bombillos tradicionales de filamento. Los ahorradores, fluorescentes y LED son residuos especiales.' }),
  noAprovechable('cepillo_dientes', 'Cepillo de dientes', ['cepillo', 'cepillo dental', 'toothbrush'], ['Va en la bolsa negra.']),
  noAprovechable('maquina_afeitar', 'Máquina de afeitar desechable', ['cuchilla de afeitar', 'rasuradora', 'gillette', 'razor', 'disposable razor'], [
    'Cubre la cuchilla con su tapa o con cinta para que nadie se corte.',
  ]),
  noAprovechable('esponja', 'Esponjas y trapos de cocina', ['esponja', 'brillo', 'trapo', 'bayetilla', 'sponge', 'rag'], ['Van en la bolsa negra.']),
  noAprovechable('ropa', 'Ropa o calzado', ['ropa', 'ropa vieja', 'camisa', 'pantalon', 'jean', 'zapatos', 'tenis', 'zapato', 'clothes', 'clothing', 'shoes', 'sneakers', 'jeans', 'textile'], [
    'Si está en buen estado, dónala o véndela: es la mejor opción.',
    'Los textiles no van en la bolsa blanca de Bogotá.',
  ], { dondeLlevar: DONDE.donar }),
  noAprovechable('retazos_tela', 'Retazos de tela', ['tela', 'retazos', 'trapos viejos', 'fabric', 'fabric scraps'], [
    'Pueden servir para manualidades o como trapos.',
  ]),
  noAprovechable('peluche', 'Peluches', ['peluche', 'muneco de peluche', 'stuffed toy', 'plush', 'teddy bear'], [
    'Si está en buen estado, lávalo y dónalo.',
  ], { dondeLlevar: DONDE.donar }),
  noAprovechable('cd', 'CD, DVD y casetes', ['cd', 'dvd', 'disco compacto', 'casete', 'cassette', 'compact disc'], [
    'El estuche plástico limpio puede ir en la bolsa blanca.',
  ], { nota: 'Algunos puntos posconsumo de RAEE los reciben; pregunta antes.' }),
  noAprovechable('esfero', 'Esferos, lápices y marcadores', ['esfero', 'lapicero', 'boligrafo', 'lapiz', 'marcador', 'resaltador', 'pen', 'pencil', 'marker'], [
    'Úsalos hasta el final. Algunos colegios y papelerías recogen esferos usados.',
  ]),
  noAprovechable('vela', 'Velas', ['vela', 'velon', 'candle'], ['Va en la bolsa negra.']),
  noAprovechable('cuero', 'Cuero, correas y bolsos viejos', ['correa', 'cinturon', 'bolso', 'cartera', 'billetera', 'leather', 'belt', 'handbag', 'wallet'], [
    'Si sirve, dónalo o llévalo a reparar.',
  ], { dondeLlevar: DONDE.donar }),
  noAprovechable('caucho', 'Caucho, bandas y guantes de cocina', ['banda de caucho', 'caucho', 'liga', 'guantes de caucho', 'rubber', 'rubber band'], ['Va en la bolsa negra.']),
  noAprovechable('matera_barro', 'Matera de barro o cerámica', ['matera', 'maceta', 'matera de barro', 'flowerpot', 'clay pot'], [
    'Si está entera, regálala. Bota la tierra en el jardín.',
  ], { nota: 'Las materas de plástico limpias van en la bolsa blanca.' }),
  noAprovechable('heces_mascota', 'Excrementos de mascotas', ['popo de perro', 'residuos de mascotas', 'desechos de mascota', 'heces de perro', 'excremento', 'caca de perro', 'dog poop', 'pet waste', 'dog waste'], [
    'Recógelo con una bolsa y ciérrala bien.',
    'Nunca en la bolsa verde ni en el compost casero.',
  ]),
  noAprovechable('arena_gato', 'Arena de gato usada', ['arena para gatos', 'arena sanitaria', 'cat litter', 'kitty litter'], [
    'En bolsa cerrada. No la botes al inodoro.',
  ]),
  noAprovechable('pelo_mascota', 'Pelo y pañales de mascotas', ['pelo de perro', 'pelo de gato', 'panal para perro', 'tapete de entrenamiento', 'pet hair', 'puppy pad'], [
    'En bolsa cerrada.',
  ]),
  noAprovechable('bolsa_excrementos', 'Bolsas de excrementos de mascotas', ['bolsa para popo', 'bolsa biodegradable de mascota', 'poop bag'], [
    'Aunque digan "biodegradables", van en la bolsa negra.',
  ]),

  // ============================================================ Especial: pilas y baterías
  r('pilas', {
    nombre: 'Pilas (AA, AAA, C, D, 9 V)',
    caneca: 'especial',
    sinonimos: ['pila', 'pilas', 'pila alcalina', 'pilas aa', 'pilas aaa', 'pila doble a', 'pila triple a', 'bateria alcalina', 'battery', 'batteries', 'aa battery', 'alkaline battery'],
    preparacion: ['Guárdalas en un frasco o caja seca hasta llevarlas.', 'No las abras ni las quemes.'],
    porQueNo: POR_QUE.pilas,
    dondeLlevar: DONDE.pilas,
    servidor: 'pilas y baterias',
  }),
  r('pila_boton', {
    nombre: 'Pila de botón (reloj, calculadora)',
    caneca: 'especial',
    sinonimos: ['pila de reloj', 'pila de boton', 'pila redonda', 'cr2032', 'button cell', 'coin battery', 'watch battery'],
    preparacion: ['Cubre las caras con cinta.', 'Guárdala lejos de los niños: si se la tragan es muy peligrosa.'],
    porQueNo: POR_QUE.pilas,
    dondeLlevar: DONDE.pilas,
  }),
  r('pila_recargable', {
    nombre: 'Pilas recargables',
    caneca: 'especial',
    sinonimos: ['pila recargable', 'nimh', 'pila de niquel', 'rechargeable battery'],
    preparacion: ['Cubre los polos con cinta.', 'Guárdalas en un frasco seco.'],
    porQueNo: POR_QUE.pilas,
    dondeLlevar: DONDE.pilas,
  }),
  r('bateria_litio', {
    nombre: 'Batería de litio',
    caneca: 'especial',
    sinonimos: ['bateria', 'baterias', 'bateria de litio', 'litio', 'ion de litio', 'bateria lipo', 'bateria de patineta', 'bateria de bicicleta electrica', 'lithium battery', 'li-ion', 'lipo battery'],
    preparacion: [
      'Cubre los bornes (contactos) con cinta aislante.',
      'No la golpees, perfores ni dejes al sol. Si está hinchada, guárdala en un recipiente no inflamable (vidrio o metal) y llévala pronto.',
    ],
    porQueNo: POR_QUE.litio,
    dondeLlevar: DONDE.pilas,
    nota: 'Las baterías grandes (bicicletas o patinetas eléctricas) suelen recibirse en el almacén donde se compran; pregunta antes.',
  }),
  r('power_bank', {
    nombre: 'Power bank (batería externa)',
    caneca: 'especial',
    sinonimos: ['power bank', 'powerbank', 'bateria externa', 'cargador portatil', 'bateria portatil', 'portable charger'],
    preparacion: ['Cubre los puertos con cinta.', 'No la golpees ni la perfores. Si está hinchada, no la cargues.'],
    porQueNo: POR_QUE.litio,
    dondeLlevar: DONDE.pilas,
    nota: 'Por ser de litio, también la reciben muchos puntos posconsumo de aparatos electrónicos (RAEE).',
  }),
  r('bateria_celular', {
    nombre: 'Batería de celular o de portátil',
    caneca: 'especial',
    sinonimos: ['bateria de celular', 'bateria del telefono', 'bateria de portatil', 'bateria de computador', 'phone battery', 'laptop battery'],
    preparacion: ['Cubre los contactos con cinta.', 'Si está hinchada, no la uses ni la cargues.'],
    porQueNo: POR_QUE.litio,
    dondeLlevar: DONDE.pilas,
  }),
  r('bateria_carro', {
    nombre: 'Batería de carro o moto',
    caneca: 'especial',
    sinonimos: ['bateria de carro', 'bateria de moto', 'acumulador', 'bateria de plomo', 'car battery', 'lead acid battery'],
    preparacion: ['Manténla derecha para que no se derrame el ácido.', 'Usa guantes.'],
    porQueNo: 'Tiene plomo y ácido, muy tóxicos para las personas, el agua y el suelo.',
    dondeLlevar: 'Entrégala donde compres la nueva: los vendedores deben recibir la usada. También la reciben talleres y puntos posconsumo de baterías.',
  }),

  // ============================================================ Especial: aparatos (RAEE)
  aparato('raee', 'Aparato eléctrico o electrónico (RAEE)', ['raee', 'aparato electrico', 'aparato electronico', 'aparatos electricos', 'electronico', 'e-waste', 'electronic waste', 'electronics']),
  r('celular', {
    nombre: 'Celular',
    caneca: 'especial',
    sinonimos: ['celular', 'telefono', 'telefono movil', 'smartphone', 'movil', 'mobile phone', 'cell phone', 'phone'],
    preparacion: ['Haz copia de tus datos y restablécelo de fábrica.', 'Saca la SIM y la memoria.', 'Si la batería se puede retirar, entrégala aparte.'],
    porQueNo: POR_QUE.raee,
    dondeLlevar: DONDE.celulares,
    servidor: 'aparatos electricos',
  }),
  r('cargador', {
    nombre: 'Cargador',
    caneca: 'especial',
    sinonimos: ['cargador', 'cargador de celular', 'adaptador', 'fuente de poder', 'charger', 'power adapter'],
    preparacion: ['Enrolla el cable.', 'Si todavía sirve, regálalo.'],
    porQueNo: POR_QUE.raee,
    dondeLlevar: DONDE.celulares,
  }),
  aparato('cables', 'Cables y extensiones', ['cable', 'cables', 'extension', 'cable usb', 'multitoma', 'cable electrico', 'cord', 'usb cable', 'power strip']),
  aparato('audifonos', 'Audífonos y parlantes', ['audifonos', 'auriculares', 'diadema', 'parlante', 'bafle', 'headphones', 'earbuds', 'speaker', 'subwoofer']),
  aparato('computador', 'Computador o portátil', ['computador', 'computadora', 'portatil', 'laptop', 'pc', 'torre', 'cpu', 'computer', 'notebook computer']),
  aparato('tablet', 'Tablet o lector electrónico', ['tablet', 'tableta', 'ipad', 'kindle', 'e-reader']),
  aparato('monitor', 'Monitor o pantalla', ['monitor', 'pantalla', 'pantalla de computador', 'screen', 'display']),
  aparato('televisor', 'Televisor', ['televisor', 'tv', 'tele', 'television', 'smart tv']),
  aparato('impresora', 'Impresora o escáner', ['impresora', 'escaner', 'fotocopiadora', 'printer', 'scanner']),
  aparato('teclado_mouse', 'Teclado, mouse y accesorios', ['teclado', 'mouse', 'raton', 'webcam', 'memoria usb', 'keyboard', 'computer mouse', 'usb stick']),
  aparato('control_remoto', 'Control remoto', ['control', 'control de tv', 'remote control', 'remote'], {
    preparacion: ['Saca las pilas y entrégalas aparte.', ...PREPARAR_RAEE.slice(3)],
  }),
  aparato('router', 'Router, módem o decodificador', ['router', 'modem', 'decodificador', 'wifi', 'set top box'], {
    nota: 'Si es del operador de internet o TV, normalmente debes devolverlo a la empresa.',
  }),
  aparato('consola', 'Consola de videojuegos y controles', ['consola', 'play', 'playstation', 'xbox', 'nintendo', 'control de videojuegos', 'game console', 'gamepad']),
  aparato('camara', 'Cámara digital', ['camara', 'camara fotografica', 'camara de video', 'camera', 'digital camera']),
  aparato('juguete_electronico', 'Juguete con pilas o electrónico', ['juguete con pilas', 'juguete electronico', 'carro de control remoto', 'electronic toy'], {
    preparacion: ['Saca las pilas y entrégalas aparte.', 'Si funciona, dónalo.'],
  }),
  aparato('licuadora', 'Licuadora, batidora o procesador', ['licuadora', 'batidora', 'procesador de alimentos', 'blender', 'mixer']),
  aparato('plancha', 'Plancha de ropa o de pelo', ['plancha', 'plancha de pelo', 'alisadora', 'iron', 'hair straightener']),
  aparato('secador', 'Secador de pelo', ['secador', 'secadora de pelo', 'hair dryer', 'blow dryer']),
  aparato('microondas', 'Horno microondas', ['microondas', 'horno microondas', 'horno electrico', 'microwave']),
  aparato('cafetera', 'Cafetera, sanduchera u olla eléctrica', ['cafetera', 'sanduchera', 'tostadora', 'olla arrocera', 'freidora de aire', 'hervidor', 'coffee maker', 'toaster', 'air fryer', 'kettle']),
  aparato('ventilador', 'Ventilador o calentador', ['ventilador', 'calentador', 'calefactor', 'fan', 'heater']),
  aparato('aspiradora', 'Aspiradora', ['aspiradora', 'vacuum cleaner', 'vacuum']),
  aparato('reloj_digital', 'Reloj digital o despertador', ['reloj', 'despertador', 'reloj inteligente', 'smartwatch', 'clock', 'watch'], {
    preparacion: ['Saca la pila y entrégala aparte.', 'Si funciona, dónalo.'],
  }),
  aparato('nevera', 'Nevera o congelador', ['nevera', 'refrigerador', 'congelador', 'frigorifico', 'refrigerator', 'fridge', 'freezer'], {
    porQueNo: 'Tiene gases refrigerantes que dañan la capa de ozono y el clima, además de metales recuperables.',
    dondeLlevar: `${DONDE.raee} Por su tamaño, pregunta si la recogen en tu casa.`,
    nota: 'Algunos almacenes reciben la nevera vieja al comprar una nueva; pregunta al comprar.',
  }),
  aparato('lavadora', 'Lavadora o secadora', ['lavadora', 'secadora', 'washing machine', 'dryer'], {
    dondeLlevar: `${DONDE.raee} Por su tamaño, pregunta si la recogen en tu casa.`,
  }),
  aparato('estufa_electrica', 'Estufa u horno eléctrico grande', ['estufa', 'estufa electrica', 'horno', 'stove', 'oven'], {
    dondeLlevar: `${DONDE.raee} Por su tamaño, pregunta si la recogen en tu casa.`,
    nota: 'Si es una estufa de gas sin partes eléctricas, es chatarra: un reciclador o chatarrero puede recibirla.',
  }),

  // ============================================================ Especial: bombillos y mercurio
  r('bombillo_ahorrador', {
    nombre: 'Bombillo ahorrador (fluorescente compacto)',
    caneca: 'especial',
    sinonimos: ['bombillo ahorrador', 'ahorrador', 'bombilla', 'foco', 'bombillo', 'bombillos', 'cfl', 'energy saving bulb', 'light bulb', 'bulb'],
    preparacion: ['Guárdalo en su caja o envuelto en papel para que no se rompa.'],
    porQueNo: POR_QUE.mercurio,
    dondeLlevar: DONDE.bombillos,
  }),
  r('tubo_fluorescente', {
    nombre: 'Tubo fluorescente',
    caneca: 'especial',
    sinonimos: ['tubo fluorescente', 'lampara fluorescente', 'tubo de luz', 'fluorescent tube', 'fluorescent lamp'],
    preparacion: ['No lo rompas: envuélvelo en papel o cartón.'],
    porQueNo: POR_QUE.mercurio,
    dondeLlevar: DONDE.bombillos,
  }),
  r('bombillo_led', {
    nombre: 'Bombillo LED',
    caneca: 'especial',
    sinonimos: ['bombillo led', 'led', 'lampara led', 'cinta led', 'led bulb', 'led light'],
    preparacion: ['Envuélvelo para que no se rompa.'],
    porQueNo: POR_QUE.raee,
    dondeLlevar: DONDE.bombillos,
    nota: 'Los LED no tienen mercurio, pero son aparatos electrónicos. Si el punto de bombillos no los recibe, llévalos a un punto de RAEE.',
  }),
  r('termometro_mercurio', {
    nombre: 'Termómetro de mercurio',
    caneca: 'especial',
    sinonimos: ['termometro', 'termometro de mercurio', 'mercurio', 'thermometer', 'mercury thermometer'],
    preparacion: [
      'Guárdalo en un frasco bien cerrado.',
      'Si se rompe: abre las ventanas, no barras ni aspires el mercurio, recógelo con un cartón y guárdalo en un frasco cerrado.',
    ],
    porQueNo: POR_QUE.mercurio,
    dondeLlevar: DONDE.peligrososHogar,
    nota: 'Los termómetros digitales son aparatos electrónicos (RAEE) con pila.',
  }),

  // ============================================================ Especial: medicamentos y sanitarios
  r('medicamentos', {
    nombre: 'Medicamentos vencidos o que ya no usas',
    caneca: 'especial',
    sinonimos: ['medicamento', 'medicamentos', 'medicamentos vencidos', 'medicina', 'pastillas', 'remedios', 'pildoras', 'capsulas', 'drogas vencidas', 'medicine', 'pills', 'expired medicine', 'drugs'],
    preparacion: ['Déjalos en su empaque original (blíster o frasco).', 'Las cajas de cartón y los instructivos van en la bolsa blanca.'],
    porQueNo: POR_QUE.medicamentos,
    dondeLlevar: DONDE.medicamentos,
    servidor: 'medicamentos vencidos',
  }),
  r('jarabe', {
    nombre: 'Jarabes, gotas y cremas medicinales',
    caneca: 'especial',
    sinonimos: ['jarabe', 'gotas', 'pomada', 'crema medicinal', 'antibiotico', 'syrup', 'ointment', 'eye drops'],
    preparacion: ['Déjalos en su frasco o tubo, bien cerrados. No los vacíes por el desagüe.'],
    porQueNo: POR_QUE.medicamentos,
    dondeLlevar: DONDE.medicamentos,
  }),
  r('inhalador', {
    nombre: 'Inhaladores',
    caneca: 'especial',
    sinonimos: ['inhalador', 'puff', 'inhaler'],
    preparacion: ['No lo perfores ni lo quemes.'],
    porQueNo: 'Es un envase a presión con restos de medicamento.',
    dondeLlevar: DONDE.medicamentos,
    nota: 'No estamos seguros de que todos los contenedores de medicamentos los reciban; pregunta en la droguería.',
  }),
  r('jeringas', {
    nombre: 'Jeringas, agujas y lancetas',
    caneca: 'especial',
    sinonimos: ['jeringa', 'jeringas', 'aguja', 'agujas', 'lanceta', 'insulina', 'cortopunzante', 'material sanitario', 'syringe', 'needle', 'lancet', 'sharps'],
    preparacion: ['No le vuelvas a poner la tapa a la aguja con la mano.', 'Échalas en un recipiente rígido con tapa (tipo guardián).'],
    porQueNo: POR_QUE.sanitario,
    dondeLlevar: DONDE.sanitario,
  }),
  r('tiras_glucometro', {
    nombre: 'Tiras de glucómetro y material de pruebas',
    caneca: 'especial',
    sinonimos: ['tiras de glucometro', 'prueba de glucosa', 'prueba de embarazo', 'test strips'],
    preparacion: ['Guárdalas con las lancetas en el recipiente rígido.'],
    porQueNo: 'Tienen sangre u otros fluidos que pueden transmitir infecciones.',
    dondeLlevar: DONDE.sanitario,
    nota: 'Si no tienen sangre (por ejemplo, una prueba de embarazo sin uso médico), van en la bolsa negra.',
  }),
  r('radiografias', {
    nombre: 'Radiografías',
    caneca: 'especial',
    sinonimos: ['radiografia', 'placa de rayos x', 'rayos x', 'x-ray', 'x ray film'],
    preparacion: ['Guárdalas en su sobre.'],
    porQueNo: 'Las radiografías antiguas tienen plata y químicos.',
    dondeLlevar: DONDE.peligrososHogar,
    nota: 'No estamos seguros de un punto fijo en Bogotá; algunos hospitales o laboratorios las reciben. Si son digitales impresas en papel, van en la bolsa negra.',
  }),

  // ============================================================ Especial: aceites y químicos
  r('aceite_cocina', {
    nombre: 'Aceite de cocina usado',
    caneca: 'especial',
    sinonimos: ['aceite', 'aceite usado', 'aceite de cocina', 'aceite de freir', 'manteca', 'grasa de cocina', 'cooking oil', 'used oil', 'frying oil'],
    preparacion: ['Déjalo enfriar y cuélalo.', 'Guárdalo en una botella plástica bien cerrada.', 'Nunca por el lavaplatos ni el inodoro.'],
    porQueNo: POR_QUE.aceite,
    dondeLlevar: DONDE.aceite,
    servidor: 'aceite de cocina usado',
  }),
  r('aceite_motor', {
    nombre: 'Aceite de motor usado',
    caneca: 'especial',
    sinonimos: ['aceite de motor', 'aceite de carro', 'lubricante', 'aceite quemado', 'motor oil', 'engine oil'],
    preparacion: ['Guárdalo en un recipiente cerrado, sin mezclar con otros líquidos.'],
    porQueNo: POR_QUE.quimicos,
    dondeLlevar: 'Entrégalo en un taller o lubricentro: deben entregarlo a un gestor autorizado. También en jornadas de recolección de residuos peligrosos.',
  }),
  r('aerosol', {
    nombre: 'Aerosoles (insecticida, desodorante, pintura en spray)',
    caneca: 'especial',
    sinonimos: ['aerosol', 'spray', 'lata de spray', 'desodorante en spray', 'ambientador', 'insecticida en aerosol', 'pintura en aerosol', 'aerosol can', 'spray can'],
    preparacion: ['No lo perfores, no lo aplastes ni lo quemes.', 'Mantenlo lejos del calor.'],
    porQueNo: POR_QUE.aerosol,
    dondeLlevar: DONDE.peligrososHogar,
    nota: 'Hay guías que aceptan latas de aerosol totalmente vacías como metal; como no siempre se sabe si quedan vacías, lo más seguro es tratarlas como residuo especial.',
  }),
  r('insecticida', {
    nombre: 'Insecticidas, venenos y plaguicidas',
    caneca: 'especial',
    sinonimos: ['insecticida', 'veneno', 'raticida', 'plaguicida', 'herbicida', 'matamaleza', 'veneno para cucarachas', 'pesticide', 'insecticide', 'rat poison'],
    preparacion: ['Déjalo en su envase original, bien cerrado y fuera del alcance de niños y mascotas.', 'No lo vacíes en el desagüe ni en la tierra.'],
    porQueNo: POR_QUE.quimicos,
    dondeLlevar: DONDE.peligrososHogar,
  }),
  r('pintura', {
    nombre: 'Pinturas y lacas',
    caneca: 'especial',
    sinonimos: ['pintura', 'tarro de pintura', 'galon de pintura', 'esmalte', 'laca', 'barniz', 'vinilo', 'paint', 'paint can', 'varnish'],
    preparacion: ['Si queda poca pintura de agua (vinilo), déjala secar con la tapa abierta en un lugar ventilado.', 'Cierra bien los envases con pintura de aceite o laca.'],
    porQueNo: POR_QUE.quimicos,
    dondeLlevar: DONDE.peligrososHogar,
    nota: 'Un tarro de pintura de agua completamente seco y vacío podría ir como metal o plástico, pero no todos los recicladores lo reciben.',
  }),
  r('solventes', {
    nombre: 'Solventes (thinner, varsol, removedor)',
    caneca: 'especial',
    sinonimos: ['thinner', 'tiner', 'varsol', 'solvente', 'removedor', 'aguarras', 'gasolina blanca', 'acetona', 'solvent', 'paint thinner', 'turpentine'],
    preparacion: ['Déjalos en su envase original, bien cerrados y lejos del fuego.', 'Nunca por el desagüe.'],
    porQueNo: POR_QUE.quimicos,
    dondeLlevar: DONDE.peligrososHogar,
  }),
  r('quimicos_limpieza', {
    nombre: 'Restos de productos de limpieza fuertes',
    caneca: 'especial',
    sinonimos: ['acido muriatico', 'destapacanerias', 'soda caustica', 'limpiahornos', 'restos de cloro', 'quimicos', 'drain cleaner', 'chemicals', 'bleach'],
    preparacion: ['No los mezcles: algunas mezclas sueltan gases tóxicos.', 'Déjalos en su envase original, cerrado.'],
    porQueNo: POR_QUE.quimicos,
    dondeLlevar: DONDE.peligrososHogar,
    nota: 'El envase vacío y enjuagado va en la bolsa blanca.',
  }),
  r('esmalte_unas', {
    nombre: 'Esmalte de uñas y quitaesmalte',
    caneca: 'especial',
    sinonimos: ['esmalte de unas', 'pintaunas', 'quitaesmalte', 'nail polish', 'nail polish remover'],
    preparacion: ['Ciérralos bien.'],
    porQueNo: POR_QUE.quimicos,
    dondeLlevar: DONDE.peligrososHogar,
    nota: 'En cantidades muy pequeñas y secos, muchas guías los aceptan en la bolsa negra; lo más seguro es llevarlos a una jornada.',
  }),
  r('pegantes', {
    nombre: 'Pegantes con solvente y siliconas',
    caneca: 'especial',
    sinonimos: ['pegante', 'pegamento', 'boxer', 'colbon', 'silicona', 'glue', 'adhesive', 'contact cement'],
    preparacion: ['Ciérralos bien.'],
    porQueNo: POR_QUE.quimicos,
    dondeLlevar: DONDE.peligrososHogar,
    nota: 'El pegante escolar a base de agua (blanco) seco puede ir en la bolsa negra.',
  }),
  r('cilindro_gas', {
    nombre: 'Cilindros pequeños de gas (camping, soplete)',
    caneca: 'especial',
    sinonimos: ['cilindro de gas', 'pipeta pequena', 'gas de camping', 'repuesto de gas', 'gas canister', 'propane canister'],
    preparacion: ['No lo perfores ni lo quemes, aunque parezca vacío.'],
    porQueNo: POR_QUE.aerosol,
    dondeLlevar: DONDE.peligrososHogar,
    nota: 'Las pipetas de gas domiciliario se devuelven a la empresa distribuidora. No estamos seguros de puntos fijos para los cilindros pequeños.',
  }),
  r('extintor', {
    nombre: 'Extintor',
    caneca: 'especial',
    sinonimos: ['extintor', 'extinguidor', 'fire extinguisher'],
    preparacion: ['No lo perfores.'],
    porQueNo: 'Es un recipiente a presión con químicos.',
    dondeLlevar: 'Llévalo a una empresa de recarga de extintores: lo recargan o lo dan de baja de forma segura.',
    nota: 'No estamos seguros de un programa posconsumo para extintores domésticos; pregunta en la recargadora.',
  }),
  r('cartuchos', {
    nombre: 'Cartuchos de tinta y tóner',
    caneca: 'especial',
    sinonimos: ['cartucho', 'cartuchos', 'cartucho de tinta', 'toner', 'tinta de impresora', 'ink cartridge', 'toner cartridge', 'cartridge'],
    preparacion: ['Guárdalo en una bolsa para que no manche.', 'Considera recargarlo.'],
    porQueNo: POR_QUE.cartuchos,
    dondeLlevar: DONDE.cartuchos,
  }),

  // ============================================================ Especial: llantas
  r('llanta', {
    nombre: 'Llanta usada',
    caneca: 'especial',
    sinonimos: ['llanta', 'llantas', 'neumatico', 'caucho de carro', 'rin con llanta', 'tire', 'tyre', 'tires'],
    preparacion: ['No la dejes en la calle ni en un separador.', 'Si no la vas a llevar pronto, guárdala bajo techo para que no acumule agua.'],
    porQueNo: POR_QUE.llantas,
    dondeLlevar: DONDE.llantas,
  }),
  r('neumatico_bicicleta', {
    nombre: 'Llanta y neumático de bicicleta',
    caneca: 'especial',
    sinonimos: ['llanta de bicicleta', 'neumatico de bicicleta', 'tubo de bicicleta', 'camara de bicicleta', 'bike tire', 'inner tube'],
    preparacion: ['Pregunta en el taller de bicicletas: algunos los reutilizan.'],
    porQueNo: POR_QUE.llantas,
    dondeLlevar: DONDE.llantas,
    nota: 'No estamos seguros de que los programas de llantas reciban las de bicicleta; pregunta antes de ir.',
  }),

  // ============================================================ Voluminosos y escombros
  r('colchon', {
    nombre: 'Colchón',
    caneca: 'voluminoso',
    sinonimos: ['colchon', 'colchones', 'colchoneta', 'mattress'],
    preparacion: ['No lo dejes en la calle.', 'Si está en buen estado, dónalo.'],
    porQueNo: POR_QUE.voluminoso,
    dondeLlevar: DONDE.voluminosos,
  }),
  r('mueble', {
    nombre: 'Muebles (sofá, cama, silla, mesa)',
    caneca: 'voluminoso',
    sinonimos: ['mueble', 'muebles', 'sofa', 'sillon', 'cama', 'base de cama', 'silla', 'mesa', 'armario', 'closet', 'escritorio', 'furniture', 'couch', 'chair', 'table', 'wardrobe'],
    preparacion: ['Si sirve, dónalo o véndelo.', 'Si lo desarmas, junta las piezas pequeñas de metal para el reciclador.'],
    porQueNo: POR_QUE.voluminoso,
    dondeLlevar: DONDE.voluminosos,
  }),
  r('escombros', {
    nombre: 'Escombros (ladrillo, concreto, cemento)',
    caneca: 'voluminoso',
    sinonimos: ['escombro', 'escombros', 'ladrillo', 'ladrillos', 'concreto', 'cemento', 'arena de obra', 'baldosa', 'baldosas', 'enchape', 'rubble', 'debris', 'bricks', 'concrete', 'construction waste'],
    preparacion: ['Échalos en costales resistentes; no los mezcles con basura.', 'No los dejes en la calle, en parques ni en humedales.'],
    porQueNo: POR_QUE.escombros,
    dondeLlevar: DONDE.escombros,
  }),
  r('sanitario_ceramica', {
    nombre: 'Sanitario, lavamanos o lavaplatos',
    caneca: 'voluminoso',
    sinonimos: ['sanitario', 'inodoro', 'taza de bano', 'lavamanos', 'lavaplatos', 'toilet', 'sink'],
    preparacion: ['Se maneja como escombro.'],
    porQueNo: POR_QUE.escombros,
    dondeLlevar: DONDE.escombros,
    nota: 'Un lavaplatos de acero puede venderse como chatarra.',
  }),
  r('madera_grande', {
    nombre: 'Madera grande, estibas, puertas y ventanas',
    caneca: 'voluminoso',
    sinonimos: ['estiba', 'estibas', 'tabla', 'tablas', 'puerta', 'ventana', 'marco de ventana', 'madera', 'pallet', 'door', 'wood', 'lumber'],
    preparacion: ['Si sirve, regálala: las estibas y tablas se reutilizan mucho.'],
    porQueNo: POR_QUE.voluminoso,
    dondeLlevar: DONDE.voluminosos,
  }),
  r('troncos', {
    nombre: 'Troncos y poda grande',
    caneca: 'voluminoso',
    sinonimos: ['tronco', 'troncos', 'poda grande', 'arbol cortado', 'tree trunk', 'logs'],
    preparacion: ['Si el árbol está en espacio público, su poda la hace la entidad encargada; no lo cortes tú.'],
    porQueNo: POR_QUE.voluminoso,
    dondeLlevar: DONDE.voluminosos,
  }),
  r('tapete', {
    nombre: 'Tapetes y alfombras',
    caneca: 'voluminoso',
    sinonimos: ['tapete', 'alfombra', 'carpet', 'rug'],
    preparacion: ['Enróllalo y amárralo.', 'Si está en buen estado, dónalo.'],
    porQueNo: POR_QUE.voluminoso,
    dondeLlevar: DONDE.voluminosos,
    nota: 'Un tapete pequeño que quepa enrollado en una bolsa puede ir en la bolsa negra.',
  }),
  r('vidrio_grande', {
    nombre: 'Vidrios grandes y espejos de pared',
    caneca: 'voluminoso',
    sinonimos: ['vidrio grande', 'espejo grande', 'vidrio de puerta', 'cristal grande', 'large glass', 'glass pane'],
    preparacion: ['Pega cinta en X sobre el vidrio para que, si se rompe, no salte.', 'Protege los bordes con cartón.'],
    porQueNo: POR_QUE.escombros,
    dondeLlevar: DONDE.escombros,
  }),
  r('bicicleta', {
    nombre: 'Bicicleta o coche de bebé viejo',
    caneca: 'voluminoso',
    sinonimos: ['bicicleta', 'cicla', 'coche de bebe', 'patineta', 'bicycle', 'bike', 'stroller'],
    preparacion: ['Si sirve, dónala o véndela.'],
    porQueNo: POR_QUE.voluminoso,
    dondeLlevar: `${DONDE.voluminosos} Si es de metal, un chatarrero o reciclador puede recibirla.`,
    nota: 'Si es eléctrica, la batería es un residuo especial y se entrega aparte.',
  }),
];
