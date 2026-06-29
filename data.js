var API_URL = 'api/index.php';

var DataPasien = {
  getAll: function () {
    return fetch(API_URL + '?action=getAll')
      .then(function (res) { return res.json(); });
  },

  getById: function (id) {
    return fetch(API_URL + '?action=getById&id=' + encodeURIComponent(id))
      .then(function (res) { return res.json(); });
  },

  save: function (data) {
    return fetch(API_URL + '?action=save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (res) { return res.json(); });
  },

  update: function (id, data) {
    return fetch(API_URL + '?action=update&id=' + encodeURIComponent(id), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (res) { return res.json(); });
  },

  hapus: function (id) {
    return fetch(API_URL + '?action=delete&id=' + encodeURIComponent(id))
      .then(function (res) { return res.json(); });
  },

  getAvatarClass: function (id) {
    var classes = ['avatar-teal', 'avatar-purple', 'avatar-amber', 'avatar-rose', 'avatar-blue'];
    var num = parseInt(id.replace('RM-', ''), 10);
    return classes[(num - 1) % classes.length];
  },

  getInitials: function (nama) {
    var parts = nama.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  }
};
