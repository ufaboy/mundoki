import { choice as c, entry as e, type GradeOneCheck } from './model';

// A: recognition, B: procedure (two items), C: transfer, D: explanation.
// These items are distinct from the lesson's guided checks. A number answer is
// typed; every other item has three options, each wrong one a typical error, so
// guessing passes far less often than with two options.
export const GRADE_ONE_ASSESSMENTS: Record<string, GradeOneCheck[]> = {
  'G01-01': [
    c('¿Qué grupo está vacío?|Which group is empty?', 'Una bolsa sin fichas|A bag with no counters', ['Una bolsa con una ficha|A bag with one counter', 'Una bolsa con fichas chiquitas|A bag with tiny counters'], 'Vacío significa cero objetos.|Empty means zero objects.'),
    e('Contá ● ● ● ● ● ● ●. ¿Cuántos hay?|Count ● ● ● ● ● ● ●. How many are there?', 7, 'Son siete puntos, contados una vez cada uno.|There are seven dots, each counted once.'),
    e('Contaste 1, 2, 3, 4, 5, 6. ¿Cuántos objetos hay?|You counted 1, 2, 3, 4, 5, 6. How many objects are there?', 6, 'El último número indica la cantidad total.|The last number gives the total.'),
    e('Hay seis botones; los pasás a otra mesa sin perder ninguno. ¿Cuántos llevaste?|There are six buttons; you move them to another table without losing any. How many did you move?', 6, 'Mover los botones no cambia su cantidad.|Moving the buttons does not change their quantity.'),
    c('Dos filas tienen las mismas cinco fichas, pero una está más separada. ¿Qué fila tiene más?|Two rows use the same five counters, but one is more spread out. Which row has more?', 'Ninguna: solo cambió el espacio|Neither: only the spacing changed', ['La fila más larga|The longer row', 'La fila más corta|The shorter row'], 'No se agregó ni se quitó ninguna ficha.|No counter was added or removed.'),
  ],
  'G01-02': [
    c('¿Qué representa una decena?|What does one ten represent?', 'Diez unidades|Ten ones', ['Una unidad|One one', 'Cien unidades|One hundred ones'], 'Agrupamos diez unidades para formar una decena.|We group ten ones to make one ten.'),
    e('¿Qué número corresponde a ● ● ● ● ● ● ● ● ●?|Which number matches ● ● ● ● ● ● ● ● ●?', 9, 'El dibujo contiene nueve puntos.|The picture has nine dots.'),
    e('Una decena y ocho unidades. ¿Qué número es?|One ten and eight ones. Which number is it?', 18, '10 + 8 = 18.|10 + 8 = 18.'),
    e('Hay seis paquetes de diez semillas y tres semillas sueltas. ¿Cuántas semillas hay?|There are six packs of ten seeds and three loose seeds. How many seeds are there?', 63, 'Los paquetes contienen 60; con tres más son 63.|The packs contain 60; with three more there are 63.'),
    c('¿Por qué el 2 de 27 vale veinte?|Why does the 2 in 27 mean twenty?', 'Está en el lugar de las decenas: dos grupos de diez|It is in the tens place: two groups of ten', ['Toda cifra 2 vale veinte|Every digit 2 means twenty', 'Porque 2 + 7 = 9|Because 2 + 7 = 9'], 'Su posición indica dos grupos de diez.|Its position indicates two groups of ten.'),
  ],
  'G01-03': [
    c('¿Qué comparación es correcta?|Which comparison is correct?', '8 es mayor que 5|8 is greater than 5', ['5 es mayor que 8|5 is greater than 8', '8 y 5 son iguales|8 and 5 are equal'], 'Al emparejar sobran tres del grupo de ocho.|Pairing leaves three in the group of eight.'),
    e('¿Qué número está justo antes de 15?|Which number is just before 15?', 14, '14 + 1 = 15.|14 + 1 = 15.'),
    c('Ordená de menor a mayor: 11, 4, 8.|Order from smallest to largest: 11, 4, 8.', '4, 8, 11|4, 8, 11', ['11, 8, 4|11, 8, 4', '11, 4, 8|11, 4, 8'], 'Primero va el menor y al final el mayor.|The smallest comes first and the largest last.'),
    e('Hay 9 niños y 7 sillas. ¿Cuántos niños se quedan sin silla?|There are 9 children and 7 chairs. How many children have no chair?', 2, 'Siete parejas niño–silla; quedan 2 niños sin silla.|Seven child–chair pairs; 2 children have no chair.'),
    c('¿Por qué dos grupos emparejados sin sobrantes tienen igual cantidad?|Why do two groups paired with no leftovers have the same quantity?', 'Cada objeto tiene exactamente una pareja|Each object has exactly one partner', ['Todos los objetos deben ser del mismo tamaño|All objects must have the same size', 'Las dos filas miden lo mismo|Both rows are the same length'], 'Cada objeto tiene pareja y no sobra ninguno.|Every object has a partner and none are left over.'),
  ],
  'G01-04': [
    c('¿Qué pregunta pide una posición?|Which question asks for a position?', '¿Quién está segundo?|Who is second?', ['¿Cuántos hay?|How many are there?', '¿Cuántos faltan?|How many are missing?'], 'Segundo indica un lugar en un orden.|Second indicates a place in an order.'),
    e('Fila: Eva, Max, Luz, Ian. ¿Cuántas personas hay?|Line: Eva, Max, Luz, Ian. How many people are there?', 4, 'Contamos los cuatro nombres.|We count the four names.'),
    c('Desde Eva, ¿quién está tercero en Eva, Max, Luz, Ian?|Starting with Eva, who is third in Eva, Max, Luz, Ian?', 'Luz|Luz', ['Max|Max', 'Ian|Ian'], 'Eva primera, Max segundo, Luz tercera.|Eva first, Max second, Luz third.'),
    e('Cuatro autos esperan. El segundo sale. ¿Cuántos quedan?|Four cars wait. The second leaves. How many remain?', 3, 'Sale un solo auto; segundo era su posición.|Only one car leaves; second was its position.'),
    c('¿Por qué hay que indicar desde dónde contamos posiciones?|Why must we say where we start counting positions?', 'El orden cambia si empezamos por el otro extremo|The order changes if we start at the other end', ['La cantidad cambia al mirar del otro lado|The quantity changes when seen from the other side', 'Porque el primero siempre es el más alto|Because the first is always the tallest'], 'Cambia la referencia de posición, no el total.|The reference for position changes, not the total.'),
  ],
  'G01-05': [
    c('¿Qué historia representa una suma?|Which story represents addition?', 'Hay 2 flores y agregamos 3|There are 2 flowers and we add 3', ['Hay 5 flores y sacamos 3|There are 5 flowers and we remove 3', 'Hay 5 flores y se marchitan 2|There are 5 flowers and 2 wilt'], 'Agregar aumenta la cantidad.|Adding increases the quantity.'),
    e('¿Cuánto es 6 + 3?|What is 6 + 3?', 9, 'Desde seis avanzamos a siete, ocho y nueve.|From six we move to seven, eight, and nine.'),
    e('Desde 5 avanzás 4 pasos. ¿Dónde terminás?|From 5 you move 4 steps forward. Where do you end?', 9, 'Los pasos llegan a 6, 7, 8 y 9.|The steps land on 6, 7, 8, and 9.'),
    e('En un estante hay 4 libros y en otro 6. ¿Cuántos hay juntos?|One shelf has 4 books and another has 6. How many altogether?', 10, '4 + 6 = 10 libros.|4 + 6 = 10 books.'),
    c('¿Por qué 6 + 4 y 4 + 6 dan igual?|Why do 6 + 4 and 4 + 6 give the same result?', 'Reordenan los mismos dos grupos|They reorder the same two groups', ['Porque solo contamos el grupo de seis|Because we only count the group of six', 'Porque toda suma da 10|Because every sum makes 10'], 'El orden no cambia el total de objetos.|Order does not change the total number of objects.'),
  ],
  'G01-06': [
    c('¿Qué situación puede representarse con 10 − 4?|Which situation can 10 − 4 represent?', 'Hay 10 y se van 4|There are 10 and 4 leave', ['Hay 10 y llegan 4|There are 10 and 4 arrive', 'Hay 4 y llegan 10|There are 4 and 10 arrive'], 'Restamos la cantidad que se va.|We subtract the number that leaves.'),
    e('¿Cuánto es 9 − 3?|What is 9 − 3?', 6, 'Retrocedemos tres: 8, 7, 6.|We move back three: 8, 7, 6.'),
    e('Tenés 7. ¿Cuánto falta para llegar a 10?|You have 7. How many more to reach 10?', 3, '7 + 3 = 10.|7 + 3 = 10.'),
    e('Hay 9 platos y 5 vasos. ¿Cuántos platos más que vasos hay?|There are 9 plates and 5 cups. How many more plates than cups are there?', 4, 'Cinco pares dejan cuatro platos sin pareja.|Five pairs leave four plates unpaired.'),
    c('¿Por qué 6 + 3 comprueba 9 − 3 = 6?|Why does 6 + 3 check 9 − 3 = 6?', 'Devuelve los tres que quitamos|It puts back the three we removed', ['Quita otros tres|It removes three more', 'Porque 6 y 3 son números chicos|Because 6 and 3 are small numbers'], 'Volvemos a la cantidad inicial de nueve.|We return to the starting quantity of nine.'),
  ],
  'G01-07': [
    c('¿Qué cuenta es verdadera?|Which calculation is true?', '9 = 4 + 5|9 = 4 + 5', ['9 = 4 + 6|9 = 4 + 6', '9 + 4 = 5|9 + 4 = 5'], 'Nueve es lo mismo que cuatro y cinco.|Nine is the same as four and five.'),
    e('¿Qué número falta en 10 = 4 + __?|Which number is missing in 10 = 4 + __?', 6, 'Diez es lo mismo que cuatro y seis.|Ten is the same as four and six.'),
    e('¿Cuánto es 8 + 4? Completá diez primero.|What is 8 + 4? Make ten first.', 12, '4 = 2 + 2; 8 + 2 + 2 = 12.|4 = 2 + 2; 8 + 2 + 2 = 12.'),
    e('Hay nueve pasajeros y suben seis. Completá diez: ¿cuántos hay en total?|There are nine passengers and six board. Make ten: how many are there altogether?', 15, 'De los seis usamos uno; quedan cinco. 10 + 5 = 15.|We use one of the six; five remain. 10 + 5 = 15.'),
    c('Para 8 + 6, alguien escribe 10 + 6. ¿Qué olvidó?|For 8 + 6, someone writes 10 + 6. What did they forget?', 'Que usó dos del seis para completar diez|That they used two of the six to make ten', ['Nada: 10 + 6 está bien|Nothing: 10 + 6 is right', 'Que hay que sumar 8 + 10|That they must add 8 + 10'], 'Quedan cuatro, así que corresponde 10 + 4.|Four remain, so it should be 10 + 4.'),
  ],
  'G01-08': [
    c('¿Qué grupo se repite en ○ △ △ ○ △ △?|Which group repeats in ○ △ △ ○ △ △?', '○ △ △|○ △ △', ['○ △|○ △', '△ △|△ △'], 'Cada repetición tiene un círculo y dos triángulos.|Each repeat has a circle and two triangles.'),
    c('Repetimos □ ○ ○. Después de □ ○ ○ □ ○ sigue…|We repeat □ ○ ○. After □ ○ ○ □ ○ comes…', '○|○', ['□|□', '△|△'], 'Falta el segundo círculo del grupo.|The second circle of the group is missing.'),
    e('Empezá en 3 y sumá 2: 3, 5, 7, __. ¿Qué número sigue?|Start at 3 and add 2: 3, 5, 7, __. Which number comes next?', 9, '7 + 2 = 9.|7 + 2 = 9.'),
    c('Una pulsera repite estrella, luna. Después de estrella, luna, estrella viene…|A bracelet repeats star, moon. After star, moon, star comes…', 'Luna|Moon', ['Estrella|Star', 'Sol|Sun'], 'La luna completa el segundo grupo.|The moon completes the second group.'),
    c('Alguien sigue 2, 4 con 2 y dice «repito 2, 4». ¿Es una regla posible?|Someone follows 2, 4 with 2 and says “I repeat 2, 4.” Is that a possible rule?', 'Sí, si sigue repitiendo ese grupo|Yes, if they keep repeating that group', ['No, siempre hay que sumar dos|No, they must always add two', 'No, después de 4 siempre va 5|No, 5 always comes after 4'], 'Sin una regla fijada, las dos maneras de seguir pueden explicarse.|Without a fixed rule, both ways to continue can be explained.'),
  ],
  'G01-09': [
    c('De izquierda a derecha: árbol, banco, fuente. ¿Qué está entre los otros dos?|Left to right: tree, bench, fountain. What is between the others?', 'Banco|Bench', ['Árbol|Tree', 'Fuente|Fountain'], 'El banco ocupa el lugar del medio.|The bench is in the middle.'),
    c('En esa fila, ¿qué está a la derecha del banco?|In that row, what is to the right of the bench?', 'Fuente|Fountain', ['Árbol|Tree', 'Banco|Bench'], 'La fuente aparece después del banco hacia la derecha.|The fountain appears after the bench toward the right.'),
    c('Desde la casilla de abajo a la izquierda en una grilla de 2 × 2, ¿cómo llegás arriba a la derecha?|From the bottom-left square of a 2 × 2 grid, how do you reach the top right?', 'Un paso arriba y uno a la derecha|One step up and one right', ['Un paso abajo y uno a la izquierda|One step down and one left', 'Dos pasos arriba|Two steps up'], 'Se sube una fila y se pasa una columna a la derecha.|Move one row up and one column right.'),
    c('Para buscar un libro, ¿qué indicación es más precisa?|Which instruction is more precise for finding a book?', 'Está detrás de la caja que estás mirando|It is behind the box you are looking at', ['Está por ahí|It is somewhere around there', 'Está cerca|It is nearby'], 'Se da un objeto de referencia y una posición.|It gives a reference object and a position.'),
    c('¿Por qué «dos pasos» no siempre alcanza para seguir un recorrido?|Why is “two steps” not always enough to follow a route?', 'Falta indicar hacia dónde|It does not say which direction', ['Porque dos no es un número|Because two is not a number', 'Porque siempre hacen falta tres pasos|Because you always need three steps'], 'Necesitamos la dirección y la cantidad de pasos.|We need both direction and number of steps.'),
  ],
  'G01-10': [
    c('¿Cuál es una figura plana?|Which is a flat shape?', 'Círculo|Circle', ['Esfera|Sphere', 'Cubo|Cube'], 'El círculo es plano; la esfera y el cubo son cuerpos.|A circle is flat; a sphere and a cube are solids.'),
    c('Una figura cerrada tiene tres lados rectos. ¿Qué es?|A closed shape has three straight sides. What is it?', 'Triángulo|Triangle', ['Rectángulo|Rectangle', 'Círculo|Circle'], 'Los tres lados identifican al triángulo.|Three sides identify a triangle.'),
    c('¿A qué cuerpo se parece una caja con seis caras cuadradas iguales?|Which solid looks like a box with six equal square faces?', 'Cubo|Cube', ['Esfera|Sphere', 'Cuadrado|Square'], 'Un cubo tiene seis caras cuadradas iguales; un cuadrado es plano.|A cube has six equal square faces; a square is flat.'),
    c('Una lata tiene dos bases redondas y un costado curvo. ¿A qué cuerpo se parece?|A can has two round bases and a curved side. Which solid does it look like?', 'Un cilindro|A cylinder', ['Un círculo|A circle', 'Un cubo|A cube'], 'Esas partes corresponden al cilindro.|Those parts match a cylinder.'),
    c('¿Por qué un triángulo chico y uno grande son los dos triángulos?|Why are a small and a large triangle both triangles?', 'Los dos tienen tres lados rectos|Both have three straight sides', ['Porque tienen el mismo tamaño|Because they are the same size', 'Porque los dos están derechos|Because both stand upright'], 'La figura depende de sus lados y esquinas, no del tamaño ni de cómo está girada.|The shape depends on its sides and corners, not on size or how it is turned.'),
  ],
  'G01-11': [
    c('¿Qué comparamos al decir «más largo»?|What do we compare when saying “longer”?', 'El largo, de una punta a la otra|Length, from one end to the other', ['La cantidad de colores|The number of colors', 'Lo que pesa|How heavy it is'], 'El largo va de un extremo al otro.|Length goes from one end to the other.'),
    c('Con el mismo comienzo, una cinta llega a 6 bloques y otra a 4. ¿Cuál es más larga?|With the same start, one ribbon reaches 6 blocks and another 4. Which is longer?', 'La de 6 bloques|The 6-block ribbon', ['La de 4 bloques|The 4-block ribbon', 'Miden lo mismo|They are the same'], 'Con los mismos bloques, seis cubren más largo.|Using the same blocks, six cover a greater length.'),
    e('Una tira se cubre con tres bloques iguales, sin huecos. ¿Cuánto mide?|A strip is covered by three equal blocks without gaps. How long is it?', 3, 'Contamos cada bloque que cubre la tira.|We count every block covering the strip.', 'bloques|blocks'),
    c('Dos chicos comparan sus mesas contando bloques. ¿Qué bloques tienen que usar?|Two children compare their tables by counting blocks. Which blocks must they use?', 'Bloques del mismo largo|Blocks of the same length', ['Bloques de cualquier tamaño|Blocks of any size', 'Cada uno los suyos, grandes o chicos|Each their own, big or small'], 'Los conteos se comparan si la unidad es la misma.|Counts compare only when the unit is the same.'),
    c('Para medir, pusiste un bloque encima de otro. ¿Qué pasa?|When measuring, you put one block on top of another. What happens?', 'Una parte del largo se cuenta dos veces|Part of the length is counted twice', ['La mesa se acorta|The table gets shorter', 'La medida sigue exacta|The measurement is still exact'], 'Poné los bloques uno al lado del otro, sin huecos y sin encimarlos.|Put the blocks side by side, with no gaps and no overlaps.'),
  ],
  'G01-12': [
    c('Primero dibujaste y después guardaste el dibujo. ¿Cuándo dibujaste?|First you drew a picture. Then you put it away. When did you draw?', 'Antes de guardarlo|Before putting it away', ['Después de guardarlo|After putting it away', 'Al mismo tiempo|At the same time'], 'Dibujaste antes de guardar el dibujo.|You drew the picture before putting it away.'),
    c('Para guardar un dibujo: dibujar, dejar secar, guardar. ¿Qué va segundo?|To put away a drawing: draw, let dry, put away. What comes second?', 'Dejar secar|Let dry', ['Guardar|Put away', 'Dibujar|Draw'], 'Secar pasa después de dibujar y antes de guardar.|Drying happens after drawing and before putting away.'),
    e('¿Cuántos días tiene una semana?|How many days are in a week?', 7, 'De lunes a domingo son siete días.|Monday through Sunday make seven days.'),
    c('La reunión es mañana y hoy es viernes. ¿Qué día será?|The meeting is tomorrow and today is Friday. What day will it be?', 'Sábado|Saturday', ['Jueves|Thursday', 'Domingo|Sunday'], 'El día siguiente al viernes es sábado.|The day after Friday is Saturday.'),
    c('Arriba del calendario dice lunes, martes… ¿Para qué sirven esos nombres?|The top of the calendar says Monday, Tuesday… What do those names tell us?', 'Qué día de la semana es cada columna|Which day of the week each column shows', ['Que todos los meses empiezan el mismo día|That every month starts on the same day', 'Cuántos días tiene el mes|How many days the month has'], 'Las fechas cambian de columna según el mes.|Dates fall in different columns depending on the month.'),
  ],
  'G01-13': [
    c('¿Qué regla separa círculos y cuadrados?|Which rule separates circles and squares?', 'La forma|Shape', ['El tamaño|Size', 'El largo del nombre|Length of the name'], 'Clasificamos por la forma del objeto.|We sort by the object’s shape.'),
    e('Un dibujo muestra cuatro símbolos, uno por voto. ¿Cuántos votos representa?|A picture shows four symbols, one per vote. How many votes does it represent?', 4, 'La clave dice un voto por símbolo.|The key says one vote per symbol.'),
    e('Hay 6 votos para A y 2 para B. ¿Cuántos votos hay en total?|There are 6 votes for A and 2 for B. How many votes in total?', 8, '6 + 2 = 8.|6 + 2 = 8.'),
    c('Cuatro personas eligen manzana y seis banana. ¿Qué opción tiene más votos?|Four people choose apple and six banana. Which has more votes?', 'Banana|Banana', ['Manzana|Apple', 'Empatan|It is a tie'], 'Seis es mayor que cuatro.|Six is greater than four.'),
    c('Votaron 8 amigos y ganó el triángulo. ¿Podemos decir que toda la escuela prefiere el triángulo?|8 friends voted and the triangle won. Can we say the whole school prefers the triangle?', 'No: solo votaron estos 8 amigos|No: only these 8 friends voted', ['Sí: el dibujo muestra a todos|Yes: the picture shows everyone', 'Sí: el triángulo ganó por mucho|Yes: the triangle won by a lot'], 'Los datos hablan de quienes votaron, no de los demás.|The data describe who voted, not anyone else.'),
  ],
  'G01-14': [
    c('Tenés 4 lápices y te dan 3 más. ¿Qué cuenta muestra lo que pasó?|You have 4 pencils and get 3 more. Which calculation shows what happened?', '4 + 3|4 + 3', ['4 − 3|4 − 3', '3 − 4|3 − 4'], 'Recibir más aumenta el grupo.|Receiving more increases the group.'),
    e('Hay 6 lápices y llegan 5. ¿Cuántos hay?|There are 6 pencils and 5 arrive. How many are there?', 11, '6 + 4 + 1 = 11.|6 + 4 + 1 = 11.'),
    e('Hay 12 hojas y usamos 4. ¿Cuántas quedan?|There are 12 sheets and we use 4. How many remain?', 8, '12 − 4 = 8.|12 − 4 = 8.'),
    e('Necesitamos 10 vasos y hay 6. ¿Cuántos tenemos que buscar?|We need 10 cups and have 6. How many must we get?', 4, '6 + 4 = 10; buscamos lo que falta.|6 + 4 = 10; we find what is missing.'),
    c('Quedaron 8 de 12 hojas después de usar 4. ¿Qué cuenta lo comprueba?|8 of 12 sheets remain after using 4. Which calculation checks it?', '8 + 4 = 12|8 + 4 = 12', ['8 + 12 = 20|8 + 12 = 20', '12 + 4 = 16|12 + 4 = 16'], 'Juntamos las que quedan con las usadas y volvemos al total del comienzo.|We join the remaining sheets with the used ones to get back the starting total.'),
  ],
};

// Kept apart so the page script does not ship every chapter's questions.
export { hasGradeOneEvidence } from './evidence';
