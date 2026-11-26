package com.teenverse;

import java.time.*; import java.util.*; import org.springframework.http.*; import org.springframework.web.bind.annotation.*; import jakarta.validation.Valid; import jakarta.validation.constraints.*;

@RestController @RequestMapping("/api") @CrossOrigin
public class TeenVerseController {
 private final UserRepository users; private final GoalRepository goals; private final CheckInRepository checkins;
 TeenVerseController(UserRepository u,GoalRepository g,CheckInRepository c){users=u;goals=g;checkins=c;}
 record LoginRequest(@Email String email,@NotBlank String password,UserRole role){} record CheckInRequest(@Min(1) @Max(5) int mood,@Min(1) @Max(5) int energy,String reflection){} record GoalRequest(@NotBlank String title,String category){} record ProgressRequest(@Min(0) @Max(100) int progress){}
 @PostMapping("/auth/login") public ResponseEntity<?> login(@Valid @RequestBody LoginRequest r){return users.findByEmailIgnoreCase(r.email()).filter(u->u.getPassword().equals(r.password())&&u.getRole()==r.role()).<ResponseEntity<?>>map(u->ResponseEntity.ok(Map.of("token","demo-"+u.getId(),"user",user(u)))).orElseGet(()->ResponseEntity.status(401).body(Map.of("message","Email, password, or role is incorrect.")));}
 @GetMapping("/dashboard/{id}") public Map<String,Object> dashboard(@PathVariable Long id){AppUser u=users.findById(id).orElseThrow(); return Map.of("user",user(u),"goals",goals.findByUserId(id),"events",events(),"opportunities",opportunities(),"modules",modules(),"notifications",List.of("Your mentor session is confirmed for Thursday.","New design sprint opens this week."));}
 @GetMapping("/goals/{id}") public List<Goal> listGoals(@PathVariable Long id){return goals.findByUserId(id);}
 @PostMapping("/goals/{id}") public Goal addGoal(@PathVariable Long id,@Valid @RequestBody GoalRequest r){return goals.save(new Goal(id,r.title(),0,Optional.ofNullable(r.category()).orElse("Personal")));}
 @PatchMapping("/goals/{goalId}") public Goal updateGoal(@PathVariable Long goalId,@Valid @RequestBody ProgressRequest r){Goal g=goals.findById(goalId).orElseThrow();g.setProgress(r.progress());return goals.save(g);}
 @GetMapping("/checkins/{id}") public List<CheckIn> getCheckins(@PathVariable Long id){return checkins.findTop10ByUserIdOrderByCreatedAtDesc(id);}
 @PostMapping("/checkins/{id}") public CheckIn checkin(@PathVariable Long id,@Valid @RequestBody CheckInRequest r){return checkins.save(new CheckIn(id,r.mood(),r.energy(),Optional.ofNullable(r.reflection()).orElse("")));}
 @PostMapping("/companion") public Map<String,String> companion(@RequestBody Map<String,String> body){String message=body.getOrDefault("message",""); String reply=message.toLowerCase().contains("stress")?"That sounds heavy. Try a two-minute reset, then choose one small next step. Want to plan it together?":"I’m here with you. Tell me a little more about what would make today feel more manageable.";return Map.of("reply",reply,"provider","local-demo");}
 @GetMapping("/institution/metrics") public Map<String,Object> metrics(){return Map.of("status","future-ready","activeLearners",142,"weeklyCheckins",87,"focusMinutes",1820,"note","Institution access is intentionally separate from student authentication.");}
 private Map<String,Object> user(AppUser u){return Map.of("id",u.getId(),"name",u.getName(),"email",u.getEmail(),"role",u.getRole(),"xp",u.getXp(),"streak",u.getStreak(),"focus",u.getFocus());}
 private List<Map<String,String>> events(){return List.of(Map.of("title","Design Systems Lab","date","Aug 28","type","Workshop"),Map.of("title","Campus Build Night","date","Sep 02","type","Community"));}
 private List<Map<String,String>> opportunities(){return List.of(Map.of("title","Open Source Sprint","org","GitHub Campus","tag","Applications open"),Map.of("title","Product Design Hackathon","org","TeenVerse Collective","tag","2 weeks left"));}
 private List<Map<String,String>> modules(){return List.of(Map.of("title","Human-centred design","progress","4 / 6 lessons"),Map.of("title","Managing digital overload","progress","2 / 5 lessons"));}
}
