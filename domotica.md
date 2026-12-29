# Proyecto de domótica del departamento
Actualizado: 28 de diciembre de 2026
Estado: documentación viva; distinguir hechos confirmados, planes y aspectos por verificar.

## Objetivo y principios
Implementar domótica con **Home Assistant**, priorizando Zigbee, automatizaciones locales, control manual de luces incluso sin Internet y manejo desde iPhone. Avanzar por etapas, evitando compras incompatibles y dependencias obligatorias de la nube para funciones esenciales. Para alarmas y avisos remotos se requerirá infraestructura disponible y, según la integración, Internet.

## Distribución conocida y condiciones eléctricas
- Departamento en segundo piso: sala, habitación 1, habitación 2, habitación 3 y otros ambientes; existen accesos en el primer piso. Confirmar ubicación definitiva de cerraduras y videoportero.
- Sala: **cuatro luces independientes**, cada una con control manual. Se mantiene la idea de control agrupado junto a la puerta.
- Instalación residencial **220 V / 60 Hz**. **No hay neutro en los puntos de interruptores revisados**; se instalaron capacitores/bypass para los interruptores inteligentes. No extrapolar automáticamente esa condición a otros puntos eléctricos.
- Router Wi-Fi previsto en el departamento (segundo piso); al 28/12/2026 todavía está pendiente su instalación, esperada próximamente. Verificar cobertura en la entrada del primer piso antes de comprar equipos Wi-Fi.

## Inventario y estado real (28/12/2026)
| Elemento | Estado | Observaciones |
| --- | --- | --- |
| 6 interruptores táctiles Zigbee | **Instalados; control manual operativo** | Reportados como TNCE/Tuya Zigbee, con capacitores para instalación sin neutro. Modelo exacto y compatibilidad ZHA/Zigbee2MQTT pendientes de validar. |
| Router / Wi-Fi | **Pendiente de instalación** | Debe proporcionar red local; Internet no es imprescindible para automatizaciones puramente locales. |
| Laptop para pruebas | **Disponible** | Se usará temporalmente para Home Assistant; debe permanecer encendida para que las automatizaciones dependientes de HA funcionen. |
| Coordinador Zigbee USB | **Pendiente de compra** | SONOFF ZBDongle-P es candidato, sujeto a disponibilidad y compatibilidad. Laptop por sí sola no se comunica directamente con Zigbee. |
| Home Assistant | **No instalado aún** | Configuración y emparejamiento pendientes. |
| Cerradura MADTRONIX HR04 tipo rim | **Comprada, sin instalar** | Prevista para puerta metálica; confirmar conectividad real, funciones, aplicación y eventos expuestos a Home Assistant. No asumir Wi-Fi directo ni Zigbee. |
| Segunda cerradura | **Planificada** | Para puerta de madera; sin modelo seleccionado. |
| Sensores, sirena y cámaras | **Planificados** | Aún sin modelos seleccionados. |
| Videoportero Wi-Fi con monitor interior | **Planificado** | Cámara exterior y pantalla para ver y hablar con visitas; alimentación y cobertura pendientes de revisar. |

## Etapa 1 — Iluminación Zigbee: instalada y por integrar
- Preferencia vigente: interruptores **táctiles** (idealmente vidrio), no pulsadores físicos, y control local/manual.
- Ya no corresponde indicar «comprobar neutro y comprar primer interruptor»: **seis unidades están instaladas y funcionan manualmente**, pero aún falta comprobar su control Zigbee desde Home Assistant.
- Cada circuito/luz independiente necesita su canal de control; varios focos en un mismo circuito pueden compartir canal.
- Objetivo anterior que se conserva: apagar/encender las cuatro luces independientes de la sala en grupo desde la entrada, sin perder control individual. Posible controlador de escenas Zigbee o interruptor con modo desacoplado, **solo si se confirma compatibilidad**.
- Escenas previstas: encender sala, apagar sala, apagar todas las luces.
- BSEED y MOES fueron candidatos históricos; Aqara H1 se descartó estéticamente por pulsadores físicos. No confundir estos candidatos con los interruptores ya instalados.
- Automatizaciones locales pueden seguir sin Internet **si Home Assistant, coordinador y red local permanecen encendidos**. Un binding Zigbee directo podría reducir dependencias solo entre dispositivos que lo soporten.

## Etapa 2 — Red, coordinador y Home Assistant
1. Instalar router y verificar red local, incluida cobertura Wi-Fi en primer piso.
2. Elegir y adquirir **un coordinador Zigbee USB** compatible (candidato: SONOFF ZBDongle-P); no comprar un hub Tuya adicional sin necesidad demostrada.
3. Instalar Home Assistant temporalmente en laptop y configurar ZHA o Zigbee2MQTT según compatibilidad y preferencias.
4. Emparejar **primero un interruptor** y probar encendido, apagado, estado y respuesta manual; luego integrar los demás.
5. Probar control desde iPhone dentro de la red local y escenas básicas.
6. Antes de depender de automatizaciones de seguridad, migrar a una **mini PC/thin client de bajo consumo** para operación 24/7. Home Assistant Green fue la opción original; sigue como alternativa, no como compra decidida. También se consideró Orange Pi Zero 3, pendiente de evaluar fiabilidad y soporte.
- Alexa y acceso remoto desde iPhone son posibles fases futuras; algunas funciones dependen de Internet.
- Planificar respaldo eléctrico para router, coordinador, servidor y equipos críticos si se implementa alarma.

## Etapa 3 — Cerraduras y accesos
- **MADTRONIX HR04** tipo rim, comprada para **puerta metálica**, pendiente de instalar y configurar. Verificar en pruebas si opera mediante Bluetooth, Wi-Fi con pasarela, u otro mecanismo; no asumir integración con Home Assistant por aparecer en Tuya/Smart Life.
- Se proyecta una **segunda cerradura para puerta de madera**; modelo pendiente.
- Requisitos deseados: acceso desde iPhone, funcionamiento local con métodos alternativos según modelo, y apertura remota solo por acción explícita del usuario; **nunca abrir automáticamente al tocar el timbre**.
- Automatización posible: encender luz al desbloquear la puerta **solo si la cerradura expone un evento fiable** a Home Assistant. Si no, combinar sensor de contacto y movimiento.
- El documento anterior distinguía puerta del departamento y puerta común del primer piso. **Pendiente confirmar** cuál corresponde a la metálica y cuál a la de madera; no eliminar la evaluación anterior.
- Apertura de puerta común del primer piso: **opcional** y sujeta a chapa, autorización e integración, sin compra comprometida.

## Etapa 4 — Sensores, seguridad y cámaras
- Añadir **sensores Zigbee de contacto magnético** en puertas para detectar apertura/cierre y **sensores PIR de movimiento** en accesos o pasillos.
- Un contacto detecta apertura, **no confirma ingreso de una persona**; un PIR detecta movimiento, no identifica a quién. Combinar eventos para automatizaciones más útiles.
- Evaluar sirena Zigbee compatible con coordinador/Home Assistant, alertas al iPhone y modos **En casa / Fuera de casa / Noche**.
- Casos de uso: alerta por apertura inesperada en modo fuera, aviso por movimiento, puerta abierta demasiado tiempo, y encendido nocturno al entrar.
- Cámaras compatibles se evaluarán posteriormente; verificar integración local, grabación y privacidad.
- No depender de la laptop apagada para seguridad; definir disponibilidad 24/7 y respaldo de energía antes de considerar la alarma operativa.

## Etapa 5 — Videoportero Wi-Fi con monitor interior
### Requisitos actuales
- Cámara/timbre exterior en acceso del primer piso, con micrófono y altavoz, y **monitor interior dedicado para ver y hablar** con quien toca. Por ahora **no es requisito controlar luces, cerraduras ni toda la domótica desde esa pantalla**.
- **Sin Ethernet hasta el primer piso**, para evitar cableado extenso. Buscar **kit completo de videoportero con monitor** cuya comunicación inalámbrica esté expresamente confirmada; no asumir que cualquier pantalla Wi-Fi conversa con cualquier timbre.
- Monitor interior: prever **punto de alimentación eléctrica cercano**; no confundir alimentación con conexión Ethernet.
- Cámara exterior: existe un **agujero/punto ciego de contenido desconocido**. Un electricista debe inspeccionar si hay conductores, canalización y alimentación utilizable. **No se ha confirmado que exista un punto eléctrico funcional**.
- Si se dispone de alimentación compatible, preferir cámara alimentada permanentemente; si no, considerar batería recargable. No conectar dispositivos de baja tensión directamente a **220 V** sin fuente/transformador apropiado y especificaciones verificadas.
- Comprobar cobertura Wi-Fi real en la entrada, posible necesidad de repetidor/AP y funcionamiento entre cámara y monitor aun cuando falle Internet, según el kit.
- Deseable: notificaciones y conversación desde iPhone, integración con Home Assistant y operación local cuando sea viable. **La compatibilidad con Home Assistant no garantiza audio bidireccional en monitor**: exigir prueba/especificación explícita.
- Ubicación en acceso común sujeta a autorización correspondiente, si aplica.

### Opciones anteriores que se mantienen como referencia, no decisión de compra
- **Reolink Video Doorbell WiFi**: candidato anterior; no equivale por sí solo a un kit con pantalla interior.
- **Tapo D130** y **Akuvox E12W**: candidatos históricos; verificar características y disponibilidad actuales antes de comprar.
- Plan anterior: pantalla empotrada de ~10 pulgadas para controlar también luces/cámaras/cerraduras. **Se conserva como evolución futura opcional**; prioridad actual es un monitor dedicado para ver y hablar, sin tamaño definitivo.

## Automatizaciones previstas (priorizar sencillas)
1. Encender/apagar luces por horario o atardecer.
2. Encender luces por movimiento y apagarlas tras inactividad, con condiciones nocturnas.
3. Escenas «Salir», «Llegar», «Apagar todo» y control agrupado de sala.
4. Luz tenue en ruta dormitorio–baño durante la noche.
5. Simular presencia con luces cuando la vivienda esté vacía.
6. Aviso por puerta abierta durante un periodo configurable.
7. Alertas por contacto/movimiento según modo de seguridad.
8. Luz de entrada al abrir puerta y detectar movimiento; usar evento de cerradura si está disponible.
9. Notificación de llamada del videoportero y visualización en monitor; integración con HA solo si el equipo lo soporta.

## Orden recomendado de trabajo
1. **Ahora:** instalar Wi-Fi, verificar cobertura y seleccionar coordinador Zigbee.
2. **Prueba:** Home Assistant en laptop; integrar uno y luego los seis interruptores; probar control local y escenas.
3. **Accesos:** instalar HR04 y comprobar funciones/eventos reales, sin dar por garantizada integración.
4. **Infraestructura:** seleccionar mini PC/servidor estable 24/7 antes de confiar en alarmas.
5. **Seguridad:** incorporar contactos, PIR, sirena y notificaciones gradualmente.
6. **Videoportero:** revisar punto ciego, alimentación y cobertura; seleccionar kit Wi-Fi con monitor interior y audio bidireccional comprobado.
7. **Expansión:** cámaras, pantalla multifunción y nuevas automatizaciones si aportan valor.

## Decisiones que no deben perderse
- Priorizar lo mínimo funcional y **evitar compras innecesarias**.
- Interruptores táctiles Zigbee, control manual y operación local.
- Seis interruptores instalados con capacitores en puntos sin neutro; **no están aún integrados a Home Assistant**.
- Sala con cuatro luces independientes y objetivo de control agrupado.
- Coordinador Zigbee + laptop como prueba; mini PC estable después.
- Cerradura HR04 comprada para puerta metálica; segunda para madera planificada.
- Seguridad por capas: contactos, PIR, sirena, modos y alertas.
- Videoportero **Wi-Fi, sin Ethernet**, con **monitor interior para ver y hablar**; comprobar electricidad de ambos extremos, especialmente el punto ciego exterior.
- Pantalla domótica empotrada de 10 pulgadas y apertura de puerta común siguen como opciones futuras, no compromisos actuales.
- No asumir compatibilidad de dispositivos o eventos sin comprobar modelos específicos.
