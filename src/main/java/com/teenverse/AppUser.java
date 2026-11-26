package com.teenverse;

import jakarta.persistence.*;

@Entity
public class AppUser {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(unique=true, nullable=false) private String email;
 private String password; private String name; @Enumerated(EnumType.STRING) private UserRole role;
 private int xp; private int streak; private String focus;
 public AppUser(){} public AppUser(String e,String p,String n,UserRole r,int x,int s,String f){email=e;password=p;name=n;role=r;xp=x;streak=s;focus=f;}
 public Long getId(){return id;} public String getEmail(){return email;} public String getPassword(){return password;} public String getName(){return name;} public UserRole getRole(){return role;} public int getXp(){return xp;} public int getStreak(){return streak;} public String getFocus(){return focus;}
}
