package com.teenverse;
import jakarta.persistence.*;
@Entity public class Goal { @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id; private Long userId; private String title; private int progress; private String category; public Goal(){} public Goal(Long u,String t,int p,String c){userId=u;title=t;progress=p;category=c;} public Long getId(){return id;} public String getTitle(){return title;} public int getProgress(){return progress;} public String getCategory(){return category;} public void setProgress(int p){progress=Math.max(0,Math.min(100,p));} }
