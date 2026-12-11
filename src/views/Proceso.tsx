import type { Vista } from '../types'
import { useStore } from '../store'
import { todayISO } from '../format'
import { estaActiva, huevoMasViejo, totalVendible, balanceCalibre } from '../logic'

export function Proceso({ ir }: { ir: (vista: Vista) => void }) {
  const { db } = useStore()
  const hoy = todayISO()
  const activas = db.hens.filter(estaActiva).length
  const enPostura = db.hens.filter((h) => h.etapa === 'postura').length
  const stock = totalVendible(balanceCalibre(db))
  const viejo = huevoMasViejo(db, hoy)

  return (
    <section className="page">
      <header className="page-head">
        <h1>El proceso del semicriollo</h1>
        <p className="lede">
          El huevo de finca se vende directo, casi siempre en cubeta de 30, y se paga mejor que el industrial cuando la
          cáscara, la yema y el manejo están cuidados. Este es el recorrido que la herramienta controla.
        </p>
      </header>

      <ol className="proceso">
        <li>
          <h2>1. Plantel</h2>
          <p>
            Cada gallina tiene número. Pasa por pollita, levante y postura, y puede pausar si se echa de clueca, entra en
            muda o se enferma. La salida es venta, muerte o descarte. En semicriollo la postura suele empezar más tarde
            que en una ponedora de línea, cerca de las 20 a 24 semanas.
          </p>
          <p>
            Una referencia de campo, no de granja comercial: 45 gallinas criollas en pastoreo, en Puente Nacional
            (Santander), promediaron 59% de postura, con días entre 40% y 73%. Una ponedora industrial en pico busca más
            del 90%. No mezcles esas dos metas.
          </p>
          <p className="live">Ahora: {activas} activas, {enPostura} en postura.</p>
          <button type="button" className="btn btn-ghost" onClick={() => ir('gallinas')}>
            Ir al plantel
          </button>
        </li>
        <li>
          <h2>2. Recolección</h2>
          <p>
            Varias veces al día, con cubeta limpia y solo para huevo. El huevo se acomoda con la punta aguda hacia abajo,
            para que la yema quede centrada y lejos de la cámara de aire. No se mezcla el transporte de huevo con el de
            aves.
          </p>
          <button type="button" className="btn btn-ghost" onClick={() => ir('recoleccion')}>
            Anotar el día
          </button>
        </li>
        <li>
          <h2>3. Descarte y limpieza</h2>
          <p>
            Se apartan rotos, fisurados, deformes y los que huelen mal. El sucio no se lava: la cáscara es porosa y el
            agua mete bacteria. Se limpia en seco, con esponja, papel o lija fina, y después puede pasar a vendible.
          </p>
        </li>
        <li>
          <h2>4. Clasificación</h2>
          <p>
            La norma colombiana NTC 1240 separa el huevo fresco por peso. En la venta directa de semicriollo es común no
            pesar y venderlo como sale; por eso existe “sin pesar”. Si usas balanza, estos son los rangos:
          </p>
          <table>
            <thead>
              <tr>
                <th>Calibre</th>
                <th>Peso</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Jumbo</td>
                <td>más de 78 g</td>
              </tr>
              <tr>
                <td>AAA</td>
                <td>67 a 77,9 g</td>
              </tr>
              <tr>
                <td>AA</td>
                <td>60 a 66,9 g</td>
              </tr>
              <tr>
                <td>A</td>
                <td>53 a 59,9 g</td>
              </tr>
              <tr>
                <td>B</td>
                <td>46 a 52,9 g</td>
              </tr>
              <tr>
                <td>C</td>
                <td>menos de 46 g</td>
              </tr>
            </tbody>
          </table>
        </li>
        <li>
          <h2>5. Empaque</h2>
          <p>
            Se vende por unidad, por docena (12), por media cubeta (15) o por cubeta de cartón (30). En la cubeta, otra
            vez, punta aguda hacia abajo. El cartón tiene que estar limpio y seco.
          </p>
        </li>
        <li>
          <h2>6. Bodega</h2>
          <p>
            Lugar fresco, seco, sin sol directo y sin olores fuertes. En finca, sin refrigerar, el huevo aguanta unas 3 a
            4 semanas; después conviene frío, sin llegar a congelarlo. Sale primero el que entró primero.
          </p>
          <p className="live">
            Ahora: {stock} vendibles
            {viejo ? `, el más antiguo tiene ${viejo.dias} días` : ''}.
          </p>
          <button type="button" className="btn btn-ghost" onClick={() => ir('inventario')}>
            Ver bodega
          </button>
        </li>
        <li>
          <h2>7. Venta</h2>
          <p>
            En pequeña escala se vende en la finca, por encargo, en tienda o a restaurante. El pago puede ser efectivo,
            transferencia o fiado. El fiado ya no está en bodega, pero la plata sigue por cobrar.
          </p>
          <button type="button" className="btn btn-ghost" onClick={() => ir('ventas')}>
            Registrar una venta
          </button>
        </li>
        <li>
          <h2>8. Caja</h2>
          <p>
            El alimento suele ser el gasto que más pesa. También entran aves de reemplazo, vacunas, cubetas, cama,
            transporte y arreglos del galpón. Del otro lado están el huevo, la gallina que se vende y la gallinaza. El
            costo por huevo es el gasto del mes repartido entre los huevos buenos de ese mes.
          </p>
          <button type="button" className="btn btn-ghost" onClick={() => ir('caja')}>
            Ver la caja
          </button>
        </li>
      </ol>
    </section>
  )
}
