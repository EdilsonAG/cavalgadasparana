package br.com.cavalgadasparana.adm;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record OrdemDados(@NotEmpty List<Long> ids) {
}
