package com.desafio.backend.dto;

import com.desafio.backend.model.Usuario;
import java.time.LocalDate;

public class UsuarioResponseDTO {

    private Integer id;
    private String nome;
    private String email;
    private LocalDate dataNascimento;
    private Integer idade;
    private String cpf;
    private String sexo;
    private String estadoCivil;
    private String conjuge;
    private String cep;
    private String cidade;
    private String estado;
    private String endereco;
    private String complemento;
    private Boolean temNumero;
    private String numeroCasa;

    public UsuarioResponseDTO() {
    }

    public UsuarioResponseDTO(
            Integer id,
            String nome,
            String email,
            LocalDate dataNascimento,
            Integer idade,
            String cpf,
            String sexo,
            String estadoCivil,
            String conjuge,
            String cep,
            String cidade,
            String estado,
            String endereco,
            String complemento,
            Boolean temNumero,
            String numeroCasa) {
        this.id = id;
        this.nome = nome;
        this.email = email;
        this.dataNascimento = dataNascimento;
        this.idade = idade;
        this.cpf = cpf;
        this.sexo = sexo;
        this.estadoCivil = estadoCivil;
        this.conjuge = conjuge;
        this.cep = cep;
        this.cidade = cidade;
        this.estado = estado;
        this.endereco = endereco;
        this.complemento = complemento;
        this.temNumero = temNumero;
        this.numeroCasa = numeroCasa;
    }

    public UsuarioResponseDTO(Usuario usuario) {
        this.id = usuario.getId();
        this.nome = usuario.getNome();
        this.email = usuario.getEmail();
        this.dataNascimento = usuario.getDataNascimento();
        this.idade = usuario.getIdade();
        this.cpf = usuario.getCpf();
        this.sexo = usuario.getSexo();
        this.estadoCivil = usuario.getEstadoCivil();
        this.conjuge = usuario.getConjuge();
        this.cep = usuario.getCep();
        this.cidade = usuario.getCidade();
        this.estado = usuario.getEstado();
        this.endereco = usuario.getEndereco();
        this.complemento = usuario.getComplemento();
        this.temNumero = usuario.getTemNumero();
        this.numeroCasa = usuario.getNumeroCasa();
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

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

    public String getConjuge() {
        return conjuge;
    }

    public void setConjuge(String conjuge) {
        this.conjuge = conjuge;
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
