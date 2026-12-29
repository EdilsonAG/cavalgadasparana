package br.com.cavalgadasparana.evento;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface EventoRepository extends JpaRepository<Evento, Long> {

	// Na ordem escolhida pelo adm (a agenda do site reordena por data).
	List<Evento> findByDataGreaterThanEqualOrderByOrdemAscDataAscHorarioAsc(LocalDate data);

	@Query("select coalesce(max(e.ordem), 0) from Evento e")
	int maiorOrdem();
}
