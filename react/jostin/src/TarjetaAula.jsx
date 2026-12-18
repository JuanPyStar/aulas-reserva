function TarjetaAula({ aula }) {
  return (
    <article className="tarjeta">
      <h3>Aula {aula.nombre}</h3>
      <p>
        Capacidad: {aula.capacidad} puestos · {aula.libre ? "Libre" : "Ocupada"}
      </p>
    </article>
  );
}

export default TarjetaAula;
