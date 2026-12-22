package com.desafio.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import java.time.LocalDate;

public class UsuarioCadastroDTO {

    private static final String REGEX_SO_LETRAS = "^[\\p{L}]+([ '\\-][\\p{L}]+)*$";

    @NotBlank(message = "Nome é obrigatório.")
    @Pattern(regexp = REGEX_SO_LETRAS, message = "Nome deve conter apenas letras.")
    private String nome;

    @NotBlank(message = "E-mail é obrigatório.")
    @Email(message = "E-mail inválido.")
    @Pattern(regexp = "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$", message = "E-mail inválido.")
    private String email;

    @NotBlank(message = "Senha é obrigatória.")
    @Pattern(regexp = "^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9]).{8,}$", message = "A senha deve ter no mínimo 8 caracteres, com pelo menos 1 letra maiúscula, 1 letra minúscula, 1 número e 1 caractere especial.")
    private String senha;

    @NotNull(message = "Data de nascimento é obrigatória.")
    @Past(message = "A data de nascimento deve estar no passado.")
    private LocalDate dataNascimento;

    private Integer idade;

    @NotBlank(message = "CPF é obrigatório.")
    @Pattern(regexp = "^(\\d{11}|\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2})$", message = "CPF inválido.")
    private String cpf;

    @NotBlank(message = "Sexo é obrigatório.")
    private String sexo;

    @NotBlank(message = "Estado civil é obrigatório.")
    private String estadoCivil;

    @NotBlank(message = "CEP é obrigatório.")
    @Pattern(regexp = "^(\\d{8}|\\d{5}-\\d{3})$", message = "CEP inválido.")
    private String cep;

    @NotBlank(message = "Cidade é obrigatória.")
    @Pattern(regexp = REGEX_SO_LETRAS, message = "Cidade deve conter apenas letras.")
    private String cidade;

    @NotBlank(message = "Estado é obrigatório.")
    @Pattern(regexp = REGEX_SO_LETRAS, message = "Estado deve conter apenas letras.")
    private String estado;

    @NotBlank(message = "Endereço é obrigatório.")
    private String endereco;

    @NotBlank(message = "Complemento é obrigatório.")
    private String complemento;

    @Pattern(regexp = "^$|" + REGEX_SO_LETRAS, message = "Cônjuge deve conter apenas letras.")
    private String conjuge;

    @NotNull(message = "Informe se a casa tem número.")
    private Boolean temNumero;

    private String numeroCasa;

    // Getters e Setters
    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getSenha() {
        return senha;
    }

    public void setSenha(String senha) {
        this.senha = senha;
    }

    public LocalDate getDataNascimento() {
        return dataNascimento;
    }

    public void setDataNascimento(LocalDate dataNascimento) {
        this.dataNascimento = dataNascimento;
    }

    public Integer getIdade() {
        return idade;
    }

    public void setIdade(Integer idade) {
        this.idade = idade;
    }

    public String getCpf() {
        return cpf;
    }

    public void setCpf(String cpf) {
        this.cpf = cpf;
    }

    public String getSexo() {
        return sexo;
    }

    public void setSexo(String sexo) {
        this.sexo = sexo;
    }

    public String getEstadoCivil() {
        return estadoCivil;
    }

    public void setEstadoCivil(String estadoCivil) {
        this.estadoCivil = estadoCivil;
    }

    public String getCep() {
        return cep;
    }

    public void setCep(String cep) {
        this.cep = cep;
    }

    public String getCidade() {
        return cidade;
    }

    public void setCidade(String cidade) {
        this.cidade = cidade;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public String getEndereco() {
        return endereco;
    }

    public void setEndereco(String endereco) {
        this.endereco = endereco;
    }

    public String getComplemento() {
        return complemento;
    }

    public void setComplemento(String complemento) {
        this.complemento = complemento;
    }

    public String getConjuge() {
        return conjuge;
    }

    public void setConjuge(String conjuge) {
        this.conjuge = conjuge;
    }

    public Boolean getTemNumero() {
        return temNumero;
    }

    public void setTemNumero(Boolean temNumero) {
        this.temNumero = temNumero;
    }

    public String getNumeroCasa() {
        return numeroCasa;
    }

    public void setNumeroCasa(String numeroCasa) {
        this.numeroCasa = numeroCasa;
    }
}
