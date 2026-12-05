package co.edu.uniminuto.Movil_EcoBogota.data.repository;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import co.edu.uniminuto.Movil_EcoBogota.data.model.ItemCatalogo;
import co.edu.uniminuto.Movil_EcoBogota.data.model.PuntoReciclaje;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Reporte;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Solicitud;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.CatalogoApi;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.PuntoReciclajeApi;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.ReporteApi;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.SolicitudApi;
import co.edu.uniminuto.Movil_EcoBogota.data.session.SessionManager;

//Conversión entre las respuestas del backend y los modelos de la app; lógica pura probada con JUnit
public final class Mapeo {

    //Largo máximo de los textos que el backend guarda en columnas VARCHAR(255)
    public static final int MAX_TEXTO = 255;

    private Mapeo() {
    }

    //El backend nombra el rol ADMIN (o ROLE_ADMIN); la app lo guarda como ADMINISTRADOR. Cualquier otro es CIUDADANO
    public static String rolDesdeNombre(String nombreRol) {
        if (nombreRol == null) {
            return SessionManager.ROL_CIUDADANO;
        }
        String rol = nombreRol.trim().toUpperCase(Locale.ROOT);
        if (rol.startsWith("ROLE_")) {
            rol = rol.substring("ROLE_".length());
        }
        if ("ADMIN".equals(rol) || SessionManager.ROL_ADMINISTRADOR.equals(rol)) {
            return SessionManager.ROL_ADMINISTRADOR;
        }
        return SessionManager.ROL_CIUDADANO;
    }

    //El backend exige título; la app usa el tipo de problema o, si falta, el inicio de la descripción
    public static String tituloPara(String tipoProblema, String descripcion) {
        String base = tipoProblema != null && !tipoProblema.trim().isEmpty() ? tipoProblema.trim()
                : (descripcion == null ? "" : descripcion.trim());
        if (base.isEmpty()) {
            base = "Reporte ambiental";
        }
        return recortar(base, 80);
    }

    //Texto de ubicación que exige el backend: la dirección escrita o, si solo hay GPS, las coordenadas
    public static String ubicacionPara(String direccion, boolean conGps, double latitud, double longitud) {
        if (direccion != null && !direccion.trim().isEmpty()) {
            return recortar(direccion.trim(), MAX_TEXTO);
        }
        if (conGps) {
            return String.format(Locale.ROOT, "GPS %.5f, %.5f", latitud, longitud);
        }
        return null;
    }

    //Indica si la ubicación guardada es la generada desde el GPS (al editar no se muestra como dirección)
    public static boolean esUbicacionGps(String ubicacion) {
        return ubicacion != null && ubicacion.startsWith("GPS ");
    }

    public static String recortar(String texto, int maximo) {
        if (texto == null) {
            return null;
        }
        return texto.length() <= maximo ? texto : texto.substring(0, maximo);
    }

    //Diccionario id -> nombre de un catálogo
    public static Map<Long, String> nombresPorId(List<ItemCatalogo> items) {
        Map<Long, String> nombres = new HashMap<>();
        if (items != null) {
            for (ItemCatalogo item : items) {
                nombres.put(item.getId(), item.getNombre());
            }
        }
        return nombres;
    }

    //Reportes activos convertidos al modelo de la app; el borrado del backend es lógico (activo = 0)
    public static List<Reporte> aReportes(List<ReporteApi> respuesta, Map<Long, String> tipos) {
        List<Reporte> reportes = new ArrayList<>();
        if (respuesta != null) {
            for (ReporteApi api : respuesta) {
                if (api != null && api.getActivo() == 1) {
                    reportes.add(aReporte(api, tipos));
                }
            }
        }
        return reportes;
    }

    public static Reporte aReporte(ReporteApi api, Map<Long, String> tipos) {
        Reporte reporte = new Reporte();
        reporte.setId(api.getId());
        reporte.setTitulo(api.getTitulo());
        reporte.setTipoProblemaId(api.getTipoProblemaId());
        String nombreTipo = api.getTipoProblemaId() == null ? null : tipos.get(api.getTipoProblemaId());
        reporte.setTipoProblema(nombreTipo != null ? nombreTipo : api.getTitulo());
        reporte.setDescripcion(api.getDescripcion());
        reporte.setDireccion(api.getUbicacion());
        reporte.setLatitud(api.getLatitud());
        reporte.setLongitud(api.getLongitud());
        reporte.setEstado(api.getEstado());
        reporte.setFechaCreacion(api.getFechaReporte());
        reporte.setFechaActualizacion(api.getFechaActualizacion());
        reporte.setImagenUrl(api.getImagenUrl());
        reporte.setTieneFoto(api.getImagenUrl() != null && !api.getImagenUrl().trim().isEmpty());
        reporte.setUsuarioId(api.getUsuarioId());
        return reporte;
    }

    public static List<Solicitud> aSolicitudes(List<SolicitudApi> respuesta, Map<Long, String> residuos) {
        List<Solicitud> solicitudes = new ArrayList<>();
        if (respuesta != null) {
            for (SolicitudApi api : respuesta) {
                if (api != null && api.getActivo() == 1) {
                    solicitudes.add(aSolicitud(api, residuos));
                }
            }
        }
        return solicitudes;
    }

    public static Solicitud aSolicitud(SolicitudApi api, Map<Long, String> residuos) {
        Solicitud solicitud = new Solicitud();
        solicitud.setId(api.getId());
        solicitud.setResiduoId(api.getResiduoId());
        String nombreResiduo = api.getResiduoId() == null ? null : residuos.get(api.getResiduoId());
        solicitud.setResiduo(nombreResiduo != null ? nombreResiduo
                : (api.getResiduoId() == null ? "" : "#" + api.getResiduoId()));
        solicitud.setCantidad(api.getCantidad() == null ? 0 : api.getCantidad());
        solicitud.setUnidad(api.getUnidad());
        solicitud.setDireccion(api.getDireccion());
        solicitud.setObservaciones(api.getObservaciones());
        solicitud.setEstado(api.getEstado());
        solicitud.setFechaCreacion(api.getFechaSolicitud());
        solicitud.setFechaActualizacion(api.getFechaActualizacion());
        return solicitud;
    }

    //Catálogo activo y con nombre
    public static List<ItemCatalogo> aCatalogo(List<CatalogoApi> respuesta) {
        List<ItemCatalogo> items = new ArrayList<>();
        if (respuesta != null) {
            for (CatalogoApi api : respuesta) {
                if (api != null && api.getActivo() == 1 && api.getNombre() != null && !api.getNombre().trim().isEmpty()) {
                    items.add(new ItemCatalogo(api.getId(), api.getNombre().trim()));
                }
            }
        }
        return items;
    }

    public static List<PuntoReciclaje> aPuntos(List<PuntoReciclajeApi> respuesta) {
        List<PuntoReciclaje> puntos = new ArrayList<>();
        if (respuesta != null) {
            for (PuntoReciclajeApi api : respuesta) {
                if (api == null || api.getActivo() != 1) {
                    continue;
                }
                PuntoReciclaje punto = new PuntoReciclaje();
                punto.setId(api.getId());
                punto.setNombre(api.getNombre());
                String direccion = api.getDireccion();
                if (api.getLocalidad() != null && !api.getLocalidad().trim().isEmpty()) {
                    direccion = (direccion == null ? "" : direccion + " - ") + api.getLocalidad().trim();
                }
                punto.setDireccion(direccion);
                punto.setLatitud(api.getLatitud());
                punto.setLongitud(api.getLongitud());
                punto.setHorario(api.getHorario());
                punto.setResiduos(api.getMateriales());
                puntos.add(punto);
            }
        }
        return puntos;
    }

    //Filtro de puntos por residuo: los materiales del backend son texto libre, se busca el nombre sin mayúsculas
    public static List<PuntoReciclaje> filtrarPorResiduo(List<PuntoReciclaje> puntos, String residuo) {
        if (residuo == null || residuo.trim().isEmpty()) {
            return new ArrayList<>(puntos);
        }
        String buscado = residuo.trim().toLowerCase(Locale.ROOT);
        List<PuntoReciclaje> filtrados = new ArrayList<>();
        for (PuntoReciclaje punto : puntos) {
            if (punto.getResiduos() != null && punto.getResiduos().toLowerCase(Locale.ROOT).contains(buscado)) {
                filtrados.add(punto);
            }
        }
        return filtrados;
    }
}
