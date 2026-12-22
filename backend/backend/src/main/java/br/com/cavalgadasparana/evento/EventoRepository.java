package br.com.cavalgadasparana.evento;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventoRepository extends JpaRepository<Evento, Long> {

	List<Evento> findByDataGreaterThanEqualOrderByDataAscHorarioAsc(LocalDate data);
}
