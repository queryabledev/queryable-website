function openLinkedTopic() {
  const target = document.getElementById(location.hash.slice(1));
  const topic = target?.closest('details');
  if (topic) {
    topic.open = true;
    target.scrollIntoView();
  }
}

openLinkedTopic();
window.addEventListener('hashchange', openLinkedTopic);
