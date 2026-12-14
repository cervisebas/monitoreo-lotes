# Sistema de monitoreo

## Capturas de pantalla
<div style="gap: 2rem; display: flex; flex-direction: row;">
  <div style="display: flex; flex-direction: column;">
    <img src="images/mapa.png" alt="Pantalla mapa" width="150"/>
    <em>Pantalla del mapa</em>
  </div>

  <div style="display: flex; flex-direction: column;">
    <img src="images/monitoreos.png" alt="Pantalla monitoreos pendientes" width="150"/>
    <em>Pantalla de monitoreos pendientes</em>
  </div>
</div>

<div style="gap: 2rem; display: flex; flex-direction: row;">
  <div style="display: flex; flex-direction: column;">
    <img src="images/nuevo-monitoreo.png" alt="Pantalla nuevo monitoreo" width="150"/>
    <em>Pantalla de nuevo monitoreo</em>
  </div>

  <div style="display: flex; flex-direction: column;">
    <img src="images/monitoreos-lista.png" alt="Pantalla lista de monitoreos de un lote" width="150"/>
    <em>Pantalla de lista de monitoreos de un lote</em>
  </div>
</div>

<div style="gap: 2rem; display: flex; flex-direction: row;">
  <div style="display: flex; flex-direction: column;">
    <img src="images/mensaje-carga-error.png" alt="Prueba de mensaje de error de carga de monitoreo" width="150"/>
    <em>Prueba de mensaje de error de carga de monitoreo</em>
  </div>
</div>


## Entorno de desarrollo
Para el desarrollo de este sistema se utilizo:
* **Node.js**: v24.21.0
* **Pnpm**: v12.28.0

## Como iniciar el proyecto
Puedes iniciar el proyecto en modo desarrollo individualmente:

### monitoreo-lotes-api
```sh
pnpm start --port 3001
```

### monitorio-lotes-web
```sh
pnpm dev --experimental-https
```

<br>
Y para iniciar el proyecto en modo produccion:

```sh
.\iniciar-docker.ps1
```
Este archivo obtiene la ip local del equipo para configurar los Dockerfile.
<br>
<span style="color: red;">¡Dentro del archivo hay un comentario por si solo se quiere ejecutar en local!</span>
<br>

*(Es necesario tener Docker instalado)*


## Diseño de interfaz
Gran parte del diseño de interfaz lo realizo el modelo gratuito de OpenCode -> Deepseek.
Ya que en el PDF se aclaro que no valia puntos, pero aun así no queria descuidar este apartado, así que use Deepseek de apoyo para realizar una UI intuitiva.
<br>
Aclarado esto el diseño qe modele es Mobile First, eso significa que esta orientado casi en su totalidad para dispositivos mobiles.

## Tecnologias
Para el backend se utilizo:
  * **Nest.js**: Como servicio y framework de API.
  * **Drizzle ORM**: Para el mapeo de de la base de datos y migraciones.
  * **Postgres**: Como motor de almacenamiento de base de datos.


Para el frontend se utilizo:
  * **Next.js**: Como servidor de renderizado web y empaquetador.
  * **Drizzle ORM**: Para el mapeo de de la base de datos y migraciones.
  * **@sqlite.org/sqlite-wasm**: Libreria que permite utilizar SQLite en el navegador del cliente.
  * **Leaflef**: Como libreria para el manejo del mapa.

<br>
Todo en su mayoria fue programado con Typescript y usando Node.js para su ejecución.

## Manejo del GPS
Antes de explicar, es un hecho y bien sabido que el GPS de los dispositivos (en su gran mayoria) funcinan sin conexión a internet, aprovechando esta caracteristica y utilizando la libreria **"leaflet.offline"**, se cachea el diseño del mapa y así se permite una navegacion comoda dentro de la interfaz sin necesidad de una conexión constante.

*Unico detalle, se debe precargar el mapa antes de usar el modo sin conexión, si no el mapa se veria todo negro.*

## Sincronización de datos
Para la sincronización de datos se eligió hacer algo sencillo.<br>
La app web, al arrancar, inicializa una base de datos interna que almacena todos los datos recibidos por el backend, esto con el fin de poder consumirlos sin la necesidad de estar conectado.
<br>
Adicional a eso, la base de datos local de "monitoreo" cuanta con una columna llamada *"synchronized"* esta indica si la fila ha sido sincronizada con el servidor o no, si no esta sincronizada significa que el registro fue creado pero fallo y se almaceno para proximamente enviarse de nuevo.
<br>
Cada que la web se carga todos los datos son sincronizados, tanto para su descarga como para su subida.

### ¿Como se evito la duplicación?
Para evitar datos de monitoreo duplicados, lo que se hizo fue muy sencillo, cada id de monitoreo es unico, lo crea el cliente, y para que este no se duplique se utilizo una tecnica sencilla:<br>

Se obtiene el datetime del dispositivo y se realiza un calculo dejando solo 16 numeros aleatorios, con esto la probabilidad de que se repita un numero es de 10<sup>16</sup> *(osea se selecciona del 0 al 9 un total de 16 digitos)*, en terminos numeros, la probabilidad de que se repita un numero es de 1 entre 10 mil billones.

*Probabilidad: 0,00000000000001%*

**Un dato a destacar, cada que se almacena un registro esta probabilidad va subiendo muy de a poco, esto significa que, aunque la probabilidad sigue siendo baja nunca es 0 y puede llegarse a repetir un ID.**

Luego para evitar guardar más de una vez un mismo registro, se hizo que en las bases de datos el `id` sea la clave primaria, osea no se puede repetir, y en dicho caso que se intente guardar nuevamente este se ignora y pasa de largo.

## Manejo de la precisión del GPS
El manejo de la precisión del GPS no es algo que se pueda manejar con mucha maleavilidad, ya que depende mucho de los permisos y hardward del dispositivo donde se vaya a correr la aplicación.

<br>
Pero segun lo especificado en la hoja de documento, se añadio una opción para poder manejar las coordenadas de ubicación de forma manual.

<br>
Adicional a ello, en caso de que el usuario se encuentre en una ubicación donde se superpongan dos lotes o más, la interfaz de usuario le consultara a cual lote quiere seleccionar. Puede haber 2 o más lotes superpuestos y el cartel de seleccion saldra, pero en caso de que haya solo 1 lote dicho cartel no saldra por cuestiones de agilidad en la interfaz.


## Limitaciones
Limitaciones como tal, en ambos sistemas mobiles (Android & iOS) son las mismas ¿pueden cambiar en alguna otra cosa? si. Pero a la hora de desarrollar el sistema solo me he encontrado unas pocas.

### Limitaciones HTTPS
Permisos como de ubicación, cámara e instalación de la PWA requieren de que el sitio web cuente con un certificado SSL de confianza.
<br>
He logrado obtener permisos de ubicación y camara usando un certificado no valido, pero para la instalacion de la PWA al parecer se requiere de un certificado validado.
<br>
Esto se resolveria desplegando el sitio web en un hosting que contenga dominio y un certificado SSL de, por ejemplo, *Let's Encrypt*.

### Limitacion de los assets del mapa
Esto más que una limitación tecnica es una limitación de datos,  ¿a que me refiero con esto? Más arriba en la documentación comente algo acerca de como se cacheaba el diseño del mapa y que ocurre cuando no se logra cargar una zona en especifica.
<br>
Bien, lo que sucede es que en este proyecto el mapa se va cacheando mediante el usuario va navegando, haciendo zoom, moviendo la camara y transladandose; todos esos datos de imagenes se van guardando en la IndexedDB. El problema radica en cuando el usuario no cuenta con internet y a su vez no tiene cargada cierta zona del mapa, provocando así que se vean huecos negros en la pantalla o todo el mapa en negro.
<br>
Dicho problema se podria solucionar haciendo que el usuario navegue por la zona antes de pasar al modo offline, pero parece una solución un tanto incomoda.
<br>
Pero... una solución que se podria implementar para este problema es que mediante una configuracion u opcion, se pueda precargar toda una zona del mapa, evitando así que el usuario navegue por ella *(dicha solucion no se encuentra implementada en este proyecto, pero nada impiede que no se pueda hacer)*.

## Que se dejo afuera y que se podria implementar
Personalmente, varias cosas me hubiera gustado implementar en este proyecto:
* **Una UI/UX más pulida**: Más haya de que no fuece un requisito, en dicho caso que lo probara un usuario final, la accesibilidad y el diseño es lo que más importa a la hora de usar una aplicación, ya que es lo que define si un producto es eficiente y eficaz frente a otros. Además de ello, aunque uno sea programador, tampoco es adivino cuando usa algo jaja, por eso comente antes, que quise darle un diseño intuitivo con el uso de herramientas para acelear el proceso.
* **Brujula en iOS**: En Android, añadi en el mapa una flecha que muestra para donde esta apuntando la persona, esto con el fin de que se pudiera ubicar en sitios grandes, ya que los lotes son hectareas y hectareas de tierra. Bueno, en iOS no se que limitante hay al usar esta caracteristica, pero es algo que me hubiera gustado resolver en este proyecto.
* **Test en modo PWA**: Las funciones del modo offline las fui probando cortando la conexion del servidor o usando el modo de red limitada de la Dev Tool; como comente antes, una limitacion que tuve fue del certificado HTTPS validado, actualmente no cuento con un servidor dedicado o un hosting en el cual pueda desplegar y enviarles mi aplicación, así que esto fue algo de lo que tuve que dejar fuera...

Más que estas cosa que enumere no se me ocurrieron, pero es un proyecto y una idea que se podria analizar y mejorar con el tiempo, obvio no exagerando las cosas, pero uno utilizando y probando la interfaz va descubriendo opciones para añadir o mejorar, pero todo lleva su tiempo.

