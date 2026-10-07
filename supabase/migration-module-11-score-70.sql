-- Définit le seuil de réussite des quiz du module 11 à 70 %.
update public.module_quizzes as quiz
set score_passage = 70
from public.formation_modules as module
where quiz.module_id = module.id
  and module.position = 11;
