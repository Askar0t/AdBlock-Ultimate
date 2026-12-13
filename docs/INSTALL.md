# Instalación y recuperación

Seguir el README. Si file:// no funciona, se puede probar un servidor local únicamente accesible desde este equipo, como alternativa opcional (requiere dejarlo abierto durante la carga/actualización del recurso):

```powershell
py -m http.server 8765 --bind 127.0.0.1 --directory C:\AdBlock-Ultimate\dist
```

En userResourcesLocation usar http://127.0.0.1:8765/adblock-ultimate.js y mantener el mismo filtro. No publicar el puerto en Internet. Si tampoco se carga, revisar uBO completo, permiso de acceso a archivos, registro de uBO y caché. No usar tokens ni credenciales en las URLs. Para compartir, invitar colaboradores al repo privado o entregarles una copia con licencias, sin compartir tokens.

Referencia: https://github.com/gorhill/uBlock/wiki/Advanced-settings#userresourceslocation
