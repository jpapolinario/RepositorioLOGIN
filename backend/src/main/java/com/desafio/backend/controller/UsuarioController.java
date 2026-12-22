package com.desafio.backend.controller;

import java.time.LocalDate;
import java.time.Period;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.desafio.backend.dto.LoginRequest;
import com.desafio.backend.dto.UsuarioAtualizacaoDTO;
import com.desafio.backend.dto.UsuarioCadastroDTO;
import com.desafio.backend.dto.UsuarioResponseDTO;
import com.desafio.backend.model.Usuario;
import com.desafio.backend.repository.UsuarioRepository;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "http://localhost:4200")
public class UsuarioController {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioController(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    private String apenasDigitos(String valor) {
        if (valor == null) {
            return null;
        }
        return valor.replaceAll("\\D", "");
    }

    private int calcularIdade(LocalDate dataNascimento) {
        return Period.between(dataNascimento, LocalDate.now()).getYears();
    }

    @PostMapping("/cadastrar")
    public ResponseEntity<Object> cadastrarUsuario(@Valid @RequestBody UsuarioCadastroDTO dto) {
        if (usuarioRepository.existsByEmail(dto.getEmail())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("E-mail já cadastrado.");
        }

        String cpfLimpo = apenasDigitos(dto.getCpf());
        if (cpfLimpo == null || cpfLimpo.length() != 11) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("CPF inválido. Digite os 11 números.");
        }

        if (usuarioRepository.existsByCpf(cpfLimpo)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("CPF já cadastrado.");
        }

        if (usuarioRepository.existsByEmail(dto.getEmail().trim())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("E-mail já cadastrado.");
        }

        boolean temNumero = Boolean.TRUE.equals(dto.getTemNumero());
        if (temNumero && (dto.getNumeroCasa() == null || dto.getNumeroCasa().isBlank())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Informe o número da casa.");
        }

        String cepLimpo = apenasDigitos(dto.getCep());
        if (cepLimpo == null || cepLimpo.length() != 8) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("CEP inválido.");
        }

        String senhaCriptografada = passwordEncoder.encode(dto.getSenha());

        Usuario novoUsuario = new Usuario();
        novoUsuario.setNome(dto.getNome().trim());
        novoUsuario.setEmail(dto.getEmail().trim());
        novoUsuario.setSenha(senhaCriptografada);
        novoUsuario.setDataNascimento(dto.getDataNascimento());
        novoUsuario.setIdade(calcularIdade(dto.getDataNascimento()));
        novoUsuario.setCpf(cpfLimpo);
        novoUsuario.setSexo(dto.getSexo().trim());
        novoUsuario.setEstadoCivil(dto.getEstadoCivil().trim());
        boolean ehCasado = dto.getEstadoCivil().trim().toLowerCase().contains("casad");
        if (ehCasado && (dto.getConjuge() == null || dto.getConjuge().isBlank())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Nome do(a) cônjuge é obrigatório para casados.");
        }
        novoUsuario.setConjuge(ehCasado ? dto.getConjuge().trim() : null);

        novoUsuario.setCep(cepLimpo);
        novoUsuario.setCidade(dto.getCidade().trim());
        novoUsuario.setEstado(dto.getEstado().trim());
        novoUsuario.setEndereco(dto.getEndereco().trim());
        novoUsuario.setComplemento(dto.getComplemento().trim());
        novoUsuario.setTemNumero(temNumero);
        novoUsuario.setNumeroCasa(temNumero ? dto.getNumeroCasa().trim() : null);

        usuarioRepository.save(novoUsuario);

        return ResponseEntity.status(HttpStatus.CREATED).body("Usuário cadastrado.");
    }

    @PostMapping("/login")
    public ResponseEntity<Object> login(@RequestBody LoginRequest request) {
        Optional<Usuario> usuarioOpt = usuarioRepository.findByEmail(request.getEmail());

        if (usuarioOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Credenciais inválidas.");
        }

        Usuario usuario = usuarioOpt.get();

        boolean senhaValida = passwordEncoder.matches(request.getSenha(), usuario.getSenha());
        if (!senhaValida) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Credenciais inválidas.");
        }

        return ResponseEntity.ok("Login realizado com sucesso!");
    }

    @GetMapping
    public ResponseEntity<List<UsuarioResponseDTO>> listarUsuarios() {
        List<UsuarioResponseDTO> usuarios = usuarioRepository.findAll()
                .stream()
                .map(UsuarioResponseDTO::new)
                .toList();

        return ResponseEntity.ok(usuarios);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Object> buscarPorId(@PathVariable Integer id) {
        if (id == null) {
            return ResponseEntity.badRequest().body("ID inválido.");
        }

        Optional<Usuario> usuarioOpt = usuarioRepository.findById(id);

        if (usuarioOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Usuário não encontrado.");
        }

        return ResponseEntity.ok(new UsuarioResponseDTO(usuarioOpt.get()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Object> atualizarUsuario(
            @PathVariable Integer id,
            @RequestBody UsuarioAtualizacaoDTO dto) {
        if (id == null) {
            return ResponseEntity.badRequest().body("ID inválido.");
        }

        Optional<Usuario> usuarioOpt = usuarioRepository.findById(id);
        if (usuarioOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Usuário não encontrado.");
        }

        Usuario usuario = usuarioOpt.get();

        if (dto.getNomeCompleto() != null && !dto.getNomeCompleto().isBlank()) {
            usuario.setNome(dto.getNomeCompleto().trim());
        }

        if (dto.getEmail() != null && !dto.getEmail().isBlank()) {
            String novoEmail = dto.getEmail().trim();
            if (!novoEmail.equalsIgnoreCase(usuario.getEmail()) && usuarioRepository.existsByEmail(novoEmail)) {
                return ResponseEntity.status(HttpStatus.CONFLICT).body("E-mail já cadastrado por outro usuário.");
            }
            usuario.setEmail(novoEmail);
        }

        if (dto.getSenha() != null && !dto.getSenha().isBlank()) {
            usuario.setSenha(passwordEncoder.encode(dto.getSenha()));
        }

        if (dto.getDataNascimento() != null) {
            usuario.setDataNascimento(dto.getDataNascimento());
            usuario.setIdade(calcularIdade(dto.getDataNascimento()));
        }

        if (dto.getCpf() != null && !dto.getCpf().isBlank()) {
            String cpfLimpo = apenasDigitos(dto.getCpf());
            if (cpfLimpo.length() != 11) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("CPF inválido. Digite os 11 números.");
            }
            if (!cpfLimpo.equals(usuario.getCpf()) && usuarioRepository.existsByCpf(cpfLimpo)) {
                return ResponseEntity.status(HttpStatus.CONFLICT).body("CPF já cadastrado por outro usuário.");
            }
            usuario.setCpf(cpfLimpo);
        }

        if (dto.getSexo() != null && !dto.getSexo().isBlank()) {
            usuario.setSexo(dto.getSexo().trim());
        }

        if (dto.getEstadoCivil() != null && !dto.getEstadoCivil().isBlank()) {
            usuario.setEstadoCivil(dto.getEstadoCivil().trim());
            if (!dto.getEstadoCivil().trim().toLowerCase().contains("casad")) {
                usuario.setConjuge(null);
            }
        }

        if (dto.getConjuge() != null) {
            usuario.setConjuge(dto.getConjuge().isBlank() ? null : dto.getConjuge().trim());
        }

        if (dto.getCep() != null && !dto.getCep().isBlank()) {
            String cepLimpo = apenasDigitos(dto.getCep());
            if (cepLimpo.length() != 8) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("CEP inválido.");
            }
            usuario.setCep(cepLimpo);
        }

        if (dto.getCidade() != null && !dto.getCidade().isBlank()) {
            usuario.setCidade(dto.getCidade().trim());
        }

        if (dto.getEstado() != null && !dto.getEstado().isBlank()) {
            usuario.setEstado(dto.getEstado().trim());
        }

        if (dto.getEndereco() != null && !dto.getEndereco().isBlank()) {
            usuario.setEndereco(dto.getEndereco().trim());
        }

        if (dto.getComplemento() != null && !dto.getComplemento().isBlank()) {
            usuario.setComplemento(dto.getComplemento().trim());
        }

        if (dto.getTemNumero() != null) {
            usuario.setTemNumero(dto.getTemNumero());
            if (!dto.getTemNumero()) {
                usuario.setNumeroCasa(null);
            }
        }

        if (dto.getNumeroCasa() != null) {
            usuario.setNumeroCasa(dto.getNumeroCasa().isBlank() ? null : dto.getNumeroCasa().trim());
        }

        Usuario usuarioAtualizado = usuarioRepository.save(Objects.requireNonNull(usuario));
        return ResponseEntity.ok(new UsuarioResponseDTO(usuarioAtualizado));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Object> excluirUsuario(@PathVariable Integer id) {
        if (id == null) {
            return ResponseEntity.badRequest().body("ID inválido");
        }

        Optional<Usuario> usuarioOpt = usuarioRepository.findById(id);
        if (usuarioOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Usuário não encontrado.");
        }

        Usuario usuario = usuarioOpt.get();
        usuarioRepository.delete(Objects.requireNonNull(usuario));

        return ResponseEntity.ok("Usuário excluído com sucesso.");
    }
}
